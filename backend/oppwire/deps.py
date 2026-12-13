from __future__ import annotations

import hashlib
import hmac
import time
from collections import deque
from collections.abc import Iterator

from fastapi import Depends, Header, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import utcnow
from .models import PairedExtension


def sha256_hex(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


def get_db(request: Request) -> Iterator[Session]:
    with request.app.state.session_factory() as s:
        yield s


def _bearer(authorization: str | None) -> str:
    scheme, _, token = (authorization or "").partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(401, "missing bearer token", headers={"WWW-Authenticate": "Bearer"})
    return token


def require_admin(request: Request, authorization: str | None = Header(None)) -> None:
    token = _bearer(authorization)
    if not hmac.compare_digest(token.encode(), request.app.state.admin_token.encode()):
        raise HTTPException(401, "invalid admin token")


def require_extension(
    authorization: str | None = Header(None),
    instance_id: str | None = Header(None, alias="X-Oppwire-Instance"),
    db: Session = Depends(get_db),
) -> PairedExtension:
    """Every extension request carries its instance id plus the token issued for that instance at pairing."""
    token = _bearer(authorization)
    row = db.scalar(select(PairedExtension).where(PairedExtension.extension_instance_id == (instance_id or "")))
    ok = row is not None and row.status == "paired" and row.token_hash is not None \
        and hmac.compare_digest(row.token_hash, sha256_hex(token))
    if not ok:  # one message for unknown, unpaired and wrong-token: do not reveal which instance ids exist
        raise HTTPException(401, "unknown or unpaired extension")
    row.last_seen_at = utcnow()
    return row


class FailureLimiter:
    """Sliding window of failed attempts. Global, not per-IP: every caller is 127.0.0.1."""

    def __init__(self, limit: int = 5, window: float = 60.0, clock=time.monotonic):
        self.limit, self.window, self.clock = limit, window, clock
        self.hits: deque[float] = deque()

    def _trim(self) -> None:
        cutoff = self.clock() - self.window
        while self.hits and self.hits[0] <= cutoff:
            self.hits.popleft()

    def blocked(self) -> bool:
        self._trim()
        return len(self.hits) >= self.limit

    def fail(self) -> None:
        self.hits.append(self.clock())
