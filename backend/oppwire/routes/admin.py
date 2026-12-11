from __future__ import annotations

import base64
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session

from ..deps import get_db, require_admin
from ..models import Classification, Device, Post
from ..schemas import DeviceOut, PostOut, PostPage

router = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])


@router.get("/devices", response_model=list[DeviceOut])
def list_devices(db: Session = Depends(get_db)):
    return db.scalars(select(Device).order_by(Device.id)).all()


@router.delete("/devices/{device_id}", status_code=204)
def revoke_device(device_id: int, db: Session = Depends(get_db)):
    device = db.get(Device, device_id)
    if device is None:
        raise HTTPException(404, "no such device")
    device.revoked = True
    db.commit()
    return Response(status_code=204)


def _enc(ts: datetime, pid: str) -> str:
    return base64.urlsafe_b64encode(f"{ts.isoformat()}|{pid}".encode()).decode()


def _dec(cursor: str) -> tuple[datetime, str]:
    try:
        ts, pid = base64.urlsafe_b64decode(cursor.encode()).decode().split("|", 1)
        return datetime.fromisoformat(ts), pid
    except ValueError:
        raise HTTPException(400, "bad cursor") from None


def _like(q: str) -> str:
    return "%" + q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"


def _cls_dict(c: Classification | None) -> dict | None:
    if c is None:
        return None
    return {
        "provider": c.provider, "model": c.model, "summary": c.summary, "category": c.category,
        "priority": c.priority, "deadline": c.deadline, "tags": c.tags, "confidence": c.confidence,
        "created_at": c.created_at, "error": c.error,
    }


@router.get("/posts", response_model=PostPage)
def list_posts(
    source: str | None = None,
    category: str | None = None,
    min_priority: int | None = Query(None, ge=1, le=5),
    q: str | None = Query(None, max_length=200),
    cursor: str | None = None,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Post, Classification)
        .outerjoin(Classification, and_(Classification.post_id == Post.id, Classification.is_current.is_(True)))
        .order_by(Post.ingested_at.desc(), Post.id.desc())
        .limit(limit + 1)
    )
    if source:
        stmt = stmt.where(Post.source == source)
    if category:
        stmt = stmt.where(Classification.category == category)
    if min_priority:
        stmt = stmt.where(Classification.priority >= min_priority)
    if q:
        pat = _like(q)
        stmt = stmt.where(or_(Post.text.like(pat, escape="\\"), Post.author.like(pat, escape="\\")))
    if cursor:
        ts, pid = _dec(cursor)
        stmt = stmt.where(or_(Post.ingested_at < ts, and_(Post.ingested_at == ts, Post.id < pid)))
    rows = db.execute(stmt).all()
    page, more = rows[:limit], len(rows) > limit
    items = [PostOut.model_validate(p, from_attributes=True).model_copy(update={"classification": _cls_dict(c)}) for p, c in page]
    return PostPage(items=items, next_cursor=_enc(page[-1][0].ingested_at, page[-1][0].id) if more else None)
