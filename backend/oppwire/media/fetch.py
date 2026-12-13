"""Downloads post images. The links come from feed content, so they are untrusted."""
from __future__ import annotations

from urllib.parse import urljoin, urlsplit

import httpx

MAX_BYTES = 10 * 1024 * 1024
MAX_REDIRECTS = 3
TIMEOUT = 20
_HOSTS = {"pbs.twimg.com", "media.licdn.com", "i.ytimg.com"}
_SUFFIXES = (".cdninstagram.com", ".fbcdn.net")
_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


class MediaError(Exception):
    """Reading failed. The message is stored and shown: never include urls, post text or keys."""


def allowed(url: str) -> bool:
    try:
        parts = urlsplit(url)
        host, port = parts.hostname or "", parts.port  # .port raises on a malformed one
    except ValueError:
        return False
    return parts.scheme == "https" and port in (None, 443) and (host in _HOSTS or host.endswith(_SUFFIXES))


async def fetch_image(url: str) -> tuple[bytes, str]:
    """Returns (data, mime type). Redirects are followed by hand so every hop is checked."""
    try:
        async with httpx.AsyncClient(timeout=TIMEOUT, follow_redirects=False) as client:
            for _ in range(MAX_REDIRECTS + 1):
                if not allowed(url):
                    raise MediaError("Image is not on a known media host.")
                async with client.stream("GET", url) as r:
                    if r.is_redirect:
                        url = urljoin(url, r.headers.get("location", ""))
                        continue
                    if r.status_code != 200:
                        raise MediaError(f"Image download failed (HTTP {r.status_code}).")
                    mime = r.headers.get("content-type", "").split(";")[0].strip().lower()
                    if mime not in _TYPES:
                        raise MediaError("Link did not return an image.")
                    data = bytearray()
                    async for chunk in r.aiter_bytes():
                        data += chunk
                        if len(data) > MAX_BYTES:
                            raise MediaError("Image is larger than 10 MB.")
                    return bytes(data), mime
            raise MediaError("Too many redirects.")
    except (httpx.HTTPError, httpx.InvalidURL) as e:
        raise MediaError(f"Image download failed ({type(e).__name__}).") from None
