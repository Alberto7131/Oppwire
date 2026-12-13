from __future__ import annotations

import logging

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..db import utcnow
from ..deps import get_db, require_extension
from ..models import PairedExtension, Post
from ..schemas import IngestRequest, IngestResponse, PostIn

log = logging.getLogger("oppwire.ingest")
router = APIRouter()


def _apply(row: Post, p: PostIn) -> None:
    row.author, row.author_url, row.text = p.author, p.author_url, p.text
    media = [m.model_dump() for m in p.media]
    if media != row.media and row.media_status in ("failed", "skipped"):  # fresh links are worth another try
        row.media_status, row.media_error, row.media_attempts = None, None, 0
    row.media = media
    row.url, row.posted_at, row.extractor_version = p.url, p.posted_at, p.extractor_version


def _upsert(db: Session, posts: list[PostIn]) -> tuple[int, int]:
    unique = {p.id: p for p in posts}  # last copy wins within one request
    existing = {r.id: r for r in db.scalars(select(Post).where(Post.id.in_(unique)))}
    now = utcnow()
    for pid, p in unique.items():
        row = existing.get(pid)
        if row is None:
            row = Post(id=pid, source=p.source, native_id=p.native_id, seen_at=p.seen_at or now, ingested_at=now)
            db.add(row)
        _apply(row, p)
    return len(unique) - len(existing), len(posts) - len(unique) + len(existing)


@router.post("/ingest", response_model=IngestResponse)
def ingest(body: IngestRequest, ext: PairedExtension = Depends(require_extension), db: Session = Depends(get_db)):
    try:
        accepted, dupes = _upsert(db, body.posts)
        db.commit()
    except IntegrityError:  # two flushes raced on the same new id: retry sees it as existing
        db.rollback()
        accepted, dupes = _upsert(db, body.posts)
        db.commit()
    log.info("ingest", extra={"event": "ingest", "extension_id": ext.id, "accepted": accepted, "duplicates": dupes})
    return IngestResponse(accepted=accepted, duplicates=dupes)
