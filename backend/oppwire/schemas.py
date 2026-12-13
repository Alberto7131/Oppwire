from __future__ import annotations

import hashlib
from datetime import UTC, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

Source = Literal["instagram", "linkedin", "x", "youtube"]
Category = Literal["opportunity", "event", "concept", "news", "noise"]


def post_id(source: str, native_id: str) -> str:
    return hashlib.sha256(f"{source}:{native_id}".encode()).hexdigest()


def _http_url(v: str | None) -> str | None:
    # URLs get rendered as links in the app: reject javascript:, data:, etc.
    if v is not None and not v.startswith(("http://", "https://")):
        raise ValueError("must be an http(s) URL")
    return v


def _aware(v: datetime | None) -> datetime | None:
    return None if v is None else (v.replace(tzinfo=UTC) if v.tzinfo is None else v)


class MediaItem(BaseModel):
    type: Literal["image", "video", "link"]
    url: str = Field(max_length=2048)
    _v = field_validator("url")(_http_url)


class PostIn(BaseModel):
    model_config = ConfigDict(extra="ignore", str_strip_whitespace=True)
    source: Source
    native_id: str = Field(min_length=1, max_length=256)
    author: str = Field("", max_length=256)
    author_url: str | None = Field(None, max_length=2048)
    text: str = Field("", max_length=20_000)
    media: list[MediaItem] = Field(default_factory=list, max_length=20)
    url: str | None = Field(None, max_length=2048)
    posted_at: datetime | None = None
    seen_at: datetime | None = None
    extractor_version: str = Field(min_length=1, max_length=32)

    _u = field_validator("author_url", "url")(_http_url)
    _t = field_validator("posted_at", "seen_at")(_aware)

    @property
    def id(self) -> str:
        return post_id(self.source, self.native_id)


class IngestRequest(BaseModel):
    posts: list[PostIn] = Field(max_length=200)


class IngestResponse(BaseModel):
    accepted: int
    duplicates: int


class PairRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    code: str = Field(pattern=r"^\d{6}$")
    extension_instance_id: str = Field(pattern=r"^[A-Za-z0-9_-]{16,64}$")
    browser: str = Field(min_length=1, max_length=32)
    profile_label: str = Field(min_length=1, max_length=64)


class PairResponse(BaseModel):
    token: str


class PairingCodeResponse(BaseModel):
    code: str
    expires_at: datetime


class ExtensionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    browser: str
    profile_label: str
    paired_at: datetime
    last_seen_at: datetime | None
    status: str


class ClassificationOut(BaseModel):
    """Also the shared LLM contract: its JSON Schema is handed to every provider."""

    model_config = ConfigDict(from_attributes=True)
    id: str = Field(description="Post id, echoed back unchanged")
    summary: str = Field(max_length=500, description="At most 2 sentences")
    category: Category
    priority: int = Field(ge=1, le=5)
    deadline: datetime | None = Field(None, description="ISO 8601 deadline mentioned in the post, else null")
    tags: list[str] = Field(default_factory=list, max_length=8)
    confidence: float = Field(ge=0, le=1)


class FeedbackIn(BaseModel):
    """Only the fields sent are changed. A null category removes the correction."""

    category: Category | None = None
    saved: bool | None = None
    done: bool | None = None
    dismissed: bool | None = None

    @model_validator(mode="after")
    def _something(self):
        if not self.model_fields_set:
            raise ValueError("send at least one of category, saved, done, dismissed")
        return self


class PostOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    source: str
    native_id: str
    author: str
    author_url: str | None
    text: str
    media: list
    media_text: str | None
    media_status: str | None
    video_text: str | None
    video_source: str | None
    video_status: str | None
    url: str | None
    posted_at: datetime | None
    seen_at: datetime
    extractor_version: str
    ingested_at: datetime
    classification: dict | None = None


class PostPage(BaseModel):
    items: list[PostOut]
    next_cursor: str | None
