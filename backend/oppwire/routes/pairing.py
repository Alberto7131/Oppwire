from __future__ import annotations

import logging
import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import delete, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..db import utcnow
from ..deps import get_db, require_admin, require_extension, sha256_hex
from ..models import PairedExtension, PairingCode
from ..schemas import PairingCodeResponse, PairRequest, PairResponse

log = logging.getLogger("oppwire.pairing")
router = APIRouter()
CODE_TTL = timedelta(minutes=5)


@router.post("/admin/pairing-code", response_model=PairingCodeResponse, dependencies=[Depends(require_admin)])
def create_pairing_code(db: Session = Depends(get_db)):
    now = utcnow()
    db.execute(delete(PairingCode).where((PairingCode.expires_at < now) | PairingCode.used))
    live = set(db.scalars(select(PairingCode.code)))
    while (code := f"{secrets.randbelow(10**6):06d}") in live:
        pass
    row = PairingCode(code=code, expires_at=now + CODE_TTL, used=False)
    db.add(row)
    db.commit()
    return PairingCodeResponse(code=code, expires_at=row.expires_at)


@router.post("/pair", response_model=PairResponse)
def pair(body: PairRequest, request: Request, db: Session = Depends(get_db)):
    limiter = request.app.state.pair_limiter
    if limiter.blocked():
        raise HTTPException(429, "too many failed attempts, wait a minute", headers={"Retry-After": "60"})
    # Atomic single-use claim: only one concurrent caller can flip used 0 -> 1.
    claimed = db.execute(
        update(PairingCode)
        .where(PairingCode.code == body.code, PairingCode.used.is_(False), PairingCode.expires_at > utcnow())
        .values(used=True)
    ).rowcount
    if claimed != 1:
        db.rollback()
        limiter.fail()
        log.info("pairing failed", extra={"event": "pair_failed"})
        raise HTTPException(400, "invalid or expired code")
    existing = db.scalar(select(PairedExtension).where(PairedExtension.extension_instance_id == body.extension_instance_id))
    if existing is not None and existing.status == "paired":
        db.rollback()  # un-claims the code: refusing a duplicate must not burn it
        raise HTTPException(409, "This browser profile is already paired")
    token = secrets.token_urlsafe(32)
    now = utcnow()
    if existing is None:
        db.add(PairedExtension(extension_instance_id=body.extension_instance_id, browser=body.browser,
                               profile_label=body.profile_label, token_hash=sha256_hex(token), paired_at=now))
    else:  # re-pairing a removed instance reuses its row
        existing.browser, existing.profile_label = body.browser, body.profile_label
        existing.token_hash, existing.paired_at, existing.last_seen_at, existing.status = sha256_hex(token), now, None, "paired"
    try:
        db.commit()
    except IntegrityError:  # the UNIQUE constraint caught a concurrent pairing of the same instance
        db.rollback()
        raise HTTPException(409, "This browser profile is already paired") from None
    log.info("extension paired", extra={"event": "paired"})
    return PairResponse(token=token)


@router.post("/ping")
def ping(_: PairedExtension = Depends(require_extension), db: Session = Depends(get_db)):
    """Authenticated heartbeat: refreshes last_seen_at and tells the extension its pairing is still valid."""
    db.commit()
    return {"ok": True}


@router.post("/unpair")
def unpair(ext: PairedExtension = Depends(require_extension), db: Session = Depends(get_db)):
    ext.status, ext.token_hash = "removed", None
    db.commit()
    log.info("extension unpaired", extra={"event": "unpaired", "extension_id": ext.id})
    return {"ok": True}
