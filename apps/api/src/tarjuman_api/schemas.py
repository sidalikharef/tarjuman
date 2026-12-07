from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    ok: bool = True
    service: str = "tarjuman-api"
    version: str


class LanguageItem(BaseModel):
    code: str
    name: str


class ModelItem(BaseModel):
    id: str
    kind: str
    installed: bool = False
    languages: list[str] = []


class TranslateRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    source_language: str = "auto"
    target_language: str
    meeting_id: str | None = None


class TranslateResponse(BaseModel):
    text: str
    source_language: str
    target_language: str
    provider: str = "local"


class TranscribeResponse(BaseModel):
    text: str
    language: str
    segments: list[dict[str, Any]] = []
    meeting_id: str | None = None


class SummarizeRequest(BaseModel):
    meeting_id: str | None = None
    text: str | None = None
    language: str = "default"


class SummarizeResponse(BaseModel):
    meeting_id: str | None = None
    summary: str
    action_items: list[str] = []


class MeetingCreate(BaseModel):
    title: str = "New meeting"
    description: str = ""
    source_language: str = "auto"
    target_language: str = "en"
    summary_language: str = "default"
    folder: str = ""
    tags: list[str] = []


class MeetingUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    state: str | None = None
    source_language: str | None = None
    target_language: str | None = None
    summary_language: str | None = None
    folder: str | None = None
    tags: list[str] | None = None
    favorite: bool | None = None


class MeetingOut(BaseModel):
    id: str
    title: str
    description: str
    state: str
    source_language: str
    target_language: str
    summary_language: str
    folder: str
    tags: list[str]
    favorite: bool
    duration_seconds: float
    created_at: datetime
    updated_at: datetime


class SegmentOut(BaseModel):
    id: str
    t: float
    speaker: str
    src: str
    src_lang: str
    dst: str | None = None
    dst_lang: str | None = None
    created_at: datetime


class NoteOut(BaseModel):
    id: str
    title: str
    summary: str
    markdown: str
    language: str
    created_at: datetime


class JobCreate(BaseModel):
    kind: Literal["translate", "transcribe", "summarize", "audio", "batch"]
    meeting_id: str | None = None
    input: dict[str, Any] = {}
    idempotency_key: str | None = None


class JobOut(BaseModel):
    id: str
    kind: str
    status: str
    progress: int = 0
    cancel_requested: bool = False
    meeting_id: str | None = None
    input: dict[str, Any]
    output: dict[str, Any]
    error: str
    created_at: datetime
    updated_at: datetime


class RegisterRequest(BaseModel):
    email: str
    password: str = Field(min_length=8, max_length=200)
    name: str = ""
    workspace_name: str = "My Workspace"


class LoginRequest(BaseModel):
    email: str
    password: str
    workspace_slug: str | None = None


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    workspace_id: str
    user_id: str


class RefreshRequest(BaseModel):
    refresh_token: str


class LogoutRequest(BaseModel):
    refresh_token: str


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    email_verified: bool
    is_active: bool
    platform_role: str = ""


class APIKeyCreateRequest(BaseModel):
    name: str = "default"
    scopes: str = "*"


class APIKeyOut(BaseModel):
    id: str
    name: str
    scopes: str
    active: bool
    created_at: datetime
    last_used_at: datetime | None = None


class APIKeyCreatedResponse(APIKeyOut):
    key: str


class APIError(BaseModel):
    error: dict[str, Any]
