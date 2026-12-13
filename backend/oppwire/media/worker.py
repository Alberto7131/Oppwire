"""Reads the text in post images, then has the post classified again with it.

A post "waits" (no attempt used) when the reader it needs is unavailable, and "fails" after MAX_ATTEMPTS when its images
cannot be read.
"""
from __future__ import annotations

import asyncio
import logging
import re
import time
from collections import deque
from datetime import timedelta

from sqlalchemy import and_, select

from ..db import utcnow
from ..llm.base import NotAuthenticated, NotConfigured, ProviderError, RateLimited
from ..llm.registry import LLMSettings, build_provider
from ..llm.secrets_store import SecretStore
from ..llm.worker import load_settings, reclassify
from ..models import Classification, Post
from .fetch import MediaError, fetch_image
from .settings import MediaSettings, load_media_settings
from .tesseract import find_tesseract, readable, run_tesseract

log = logging.getLogger("oppwire.media")
MAX_ATTEMPTS = 2
MAX_IMAGES = 4
MAX_AGE = timedelta(days=7)
MAX_TEXT = 2000
BATCH = 5
POLL_SECONDS = 5
PAUSE_SECONDS = 300
# Narrower than the classifier's noise list on purpose: skipping here means the image is never looked at.
_PROMO = re.compile(r"\b(giveaway|follow (me|for)|like and subscribe|use code|% off|promo|sponsored)\b")


class _Wait(Exception):
    """The reader is unavailable for now."""


def _images(p: Post) -> list[str]:
    return [m["url"] for m in p.media or [] if m.get("type") == "image"][:MAX_IMAGES]


class MediaWorker:
    def __init__(self, session_factory, secrets: SecretStore, fetch=fetch_image, ocr=run_tesseract, find=find_tesseract,
                 build=build_provider, clock=time.monotonic):
        self.sf, self.secrets, self.fetch, self.ocr, self.find, self.build, self.clock = session_factory, secrets, fetch, ocr, find, build, clock
        self.calls: deque[float] = deque()
        self.paused_until = 0.0
        self.pause_reason = ""
        self.last_error: str | None = None

    def status(self) -> dict:
        return {"last_error": self.last_error}

    def _db(self, fn, *args):
        def run():
            with self.sf() as db:
                return fn(db, *args)
        return asyncio.to_thread(run)

    async def run_once(self) -> int:
        """Returns how many posts were finished (read, failed or skipped)."""
        media, llm = await self._db(lambda db: (load_media_settings(db), load_settings(db)))
        if not media.images:
            self.last_error = None
            return 0
        posts = await self._db(self._candidates)
        provider, unavailable = await self._provider(media, llm) if posts else (None, None)
        finished, error = 0, None
        for post in posts:
            if self._skip(post, media, llm):
                await self._db(self._save, post.id, "skipped")
                finished += 1
                continue
            texts, failure = [], None
            for url in _images(post):
                try:
                    data, mime = await self.fetch(url)
                    texts.append(await self._read(data, mime, media, provider, unavailable))
                except _Wait as e:
                    error = str(e)
                    break
                except (MediaError, ProviderError) as e:
                    failure = str(e)
                except Exception as e:  # one odd post must not stall the queue
                    failure = f"unexpected error ({type(e).__name__})"
            else:
                if not texts:
                    error = failure
                    finished += await self._db(self._fail, post.id, failure)
                    continue
            if texts:  # keep what was read, even if the reader ran out part way
                await self._db(self._save, post.id, "done", "\n".join(t for t in texts if t)[:MAX_TEXT])
                finished += 1
        self.last_error = error
        return finished

    async def _provider(self, media: MediaSettings, llm: LLMSettings):
        """(provider that can read images, or None; why a usable one is unavailable, or None)."""
        if media.reader == "tesseract" or llm.provider == "off":
            return None, None
        try:
            provider = await asyncio.to_thread(self.build, llm, self.secrets)  # keychain access may block
        except ProviderError as e:
            return None, str(e)
        return (provider, None) if hasattr(provider, "read_image") else (None, None)

    async def _read(self, data: bytes, mime: str, media: MediaSettings, provider, unavailable: str | None) -> str:
        if media.reader == "ai":
            if unavailable:
                raise _Wait(unavailable)
            if provider:
                return await self._ask(provider, data, mime, media)
        exe = self.find()
        if not exe:
            raise _Wait("Tesseract is not installed.")
        text, conf = await self.ocr(data, exe)
        if media.reader == "tesseract_then_ai" and provider and not readable(text, conf):
            try:
                return await self._ask(provider, data, mime, media) or text
            except (_Wait, ProviderError):
                pass
        return text

    async def _ask(self, provider, data: bytes, mime: str, media: MediaSettings) -> str:
        if self.clock() < self.paused_until:
            raise _Wait(self.pause_reason)
        while self.calls and self.calls[0] <= self.clock() - 3600:
            self.calls.popleft()
        if media.max_ai_images_per_hour and len(self.calls) >= media.max_ai_images_per_hour:
            raise _Wait("Hourly AI image limit reached.")
        self.calls.append(self.clock())
        try:
            return await provider.read_image(data, mime)
        except (RateLimited, NotAuthenticated, NotConfigured) as e:
            self.pause_reason = str(e)
            self.paused_until = self.clock() + max(getattr(e, "retry_after", None) or 0, PAUSE_SECONDS)
            raise _Wait(self.pause_reason) from None

    @staticmethod
    def _candidates(db) -> list[Post]:
        stmt = (select(Post)
                .join(Classification, and_(Classification.post_id == Post.id, Classification.is_current.is_(True)))
                .where(Post.media_status.is_(None), Post.ingested_at >= utcnow() - MAX_AGE)
                .order_by(Post.ingested_at.desc()))
        # Posts without media are most of the table, so they are filtered here without being marked.
        out = []
        for p in db.scalars(stmt):
            if p.media:
                out.append(p)
                if len(out) == BATCH:
                    break
        return out

    @staticmethod
    def _skip(p: Post, media: MediaSettings, llm: LLMSettings) -> bool:
        text = p.text.lower()
        return (not _images(p)
                or p.author.lower() in {a.lower() for a in media.blocked_authors}
                or any(w.strip().lower() in text for w in llm.prefs.avoid if w.strip())
                or bool(_PROMO.search(text)))

    @staticmethod
    def _save(db, post_id: str, status: str, text: str | None = None) -> None:
        post = db.get(Post, post_id)
        if post is None:
            return
        post.media_status, post.media_text, post.media_error = status, text, None
        if text:
            reclassify(db, None, post_id)  # commits the text and the new classification together
        else:
            db.commit()

    @staticmethod
    def _fail(db, post_id: str, message: str | None) -> int:
        """Returns 1 when the post has used its last attempt."""
        post = db.get(Post, post_id)
        if post is None:
            return 0
        post.media_attempts += 1
        post.media_error = (message or "")[:500]
        if post.media_attempts >= MAX_ATTEMPTS:
            post.media_status = "failed"
        db.commit()
        log.warning("media read failed", extra={"event": "media_failed", "attempts": post.media_attempts, "error": post.media_error[:120]})
        return int(post.media_status == "failed")

    async def run_forever(self) -> None:
        while True:
            try:
                did = await self.run_once() > 0
            except asyncio.CancelledError:
                raise
            except Exception as e:
                log.error("media iteration failed", extra={"event": "media_error", "error": type(e).__name__})
                did = False
            await asyncio.sleep(1 if did else POLL_SECONDS)
