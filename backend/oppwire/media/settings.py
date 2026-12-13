from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field
from sqlalchemy import update
from sqlalchemy.orm import Session

from ..models import Post, Setting


class MediaSettings(BaseModel):
    images: bool = True
    reader: Literal["tesseract", "ai", "tesseract_then_ai"] = "tesseract"
    captions: bool = True
    speech: bool = True
    cookie_browser: Literal["none", "chrome", "firefox", "safari", "edge", "brave"] = "none"
    max_ai_images_per_hour: int = Field(30, ge=0, le=1000, description="0 = unlimited")
    blocked_authors: list[str] = Field(default_factory=list, max_length=500)  # sent by the app, which owns the list


def load_media_settings(db: Session) -> MediaSettings:
    row = db.get(Setting, "media")
    return MediaSettings.model_validate(row.value) if row else MediaSettings()


def reopen_skipped(db: Session) -> None:
    """For when a skip rule changes. The caller commits."""
    db.execute(update(Post).where(Post.media_status == "skipped").values(media_status=None))
    db.execute(update(Post).where(Post.video_status == "skipped").values(video_status=None, video_error=None))


def save_media_settings(db: Session, s: MediaSettings) -> None:
    old = load_media_settings(db)
    if s.blocked_authors != old.blocked_authors:
        reopen_skipped(db)
    if (s.captions, s.speech, s.cookie_browser) != (old.captions, old.speech, old.cookie_browser):
        db.execute(update(Post).where(Post.video_status.in_(("skipped", "failed")))
                   .values(video_status=None, video_error=None, video_attempts=0))
    value = s.model_dump(mode="json")
    row = db.get(Setting, "media")
    if row:
        row.value = value
    else:
        db.add(Setting(key="media", value=value))
    db.commit()
