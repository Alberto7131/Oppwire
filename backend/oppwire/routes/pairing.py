from __future__ import annotations

import logging
import secrets
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from ..db import utcnow
from ..deps import get_db, require_admin, sha256_hex
from ..models import Device, PairingCode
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
    token = secrets.token_urlsafe(32)
    device = Device(name=body.device_name, token_hash=sha256_hex(token))
    db.add(device)
    db.commit()
    log.info("device paired", extra={"event": "paired", "device_id": device.id})
    return PairResponse(token=token)
