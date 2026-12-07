from __future__ import annotations

import hashlib
import hmac
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import Depends, Header, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import get_db
from .models import APIKey, RefreshToken, User, Workspace, WorkspaceMember
from .settings import settings

ph = PasswordHasher()


@dataclass
class Principal:
    workspace_id: str
    user_id: str | None
    api_key_id: str | None
    scopes: set[str]
    role: str = "member"
    platform_role: str = ""


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)


def _hash_key(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def hash_password(password: str) -> str:
    return ph.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return ph.verify(password_hash, password)
    except Exception:
        return False


def create_access_token(*, user_id: str, workspace_id: str, role: str, token_version: int = 0) -> str:
    now = utcnow()
    payload = {
        "sub": user_id,
        "wid": workspace_id,
        "role": role,
        "tv": token_version,
        "typ": "access",
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=settings.access_token_minutes)).timestamp()),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def decode_access_token(token: str) -> dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
    except jwt.PyJWTError as e:
        raise HTTPException(status_code=401, detail="Invalid or expired token") from e
    if payload.get("typ") != "access":
        raise HTTPException(status_code=401, detail="Invalid token type")
    return payload


def issue_refresh_token(db: Session, *, user_id: str, workspace_id: str) -> str:
    raw = "tjr_" + secrets.token_urlsafe(48)
    row = RefreshToken(
        user_id=user_id,
        workspace_id=workspace_id,
        token_hash=_hash_key(raw),
        expires_at=utcnow() + timedelta(days=settings.refresh_token_days),
        revoked=False,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return raw


def rotate_refresh_token(db: Session, raw: str) -> tuple[str, RefreshToken]:
    row = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == _hash_key(raw)))
    if not row or row.revoked or _aware(row.expires_at) < utcnow():
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    row.revoked = True
    db.add(row)
    db.commit()
    new_raw = issue_refresh_token(db, user_id=row.user_id, workspace_id=row.workspace_id)
    new_row = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == _hash_key(new_raw)))
    assert new_row is not None
    return new_raw, new_row


def revoke_refresh_token(db: Session, raw: str) -> None:
    row = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == _hash_key(raw)))
    if row:
        row.revoked = True
        db.add(row)
        db.commit()


def ensure_workspace(db: Session, *, slug: str, name: str) -> Workspace:
    ws = db.scalar(select(Workspace).where(Workspace.slug == slug))
    if ws:
        return ws
    ws = Workspace(slug=slug, name=name)
    db.add(ws)
    db.flush()
    return ws


def ensure_default_workspace(db: Session) -> Workspace:
    ws = db.scalar(select(Workspace).where(Workspace.slug == settings.default_workspace))
    if ws:
        return ws
    ws = Workspace(slug=settings.default_workspace, name="Default Workspace")
    db.add(ws)
    db.flush()
    if settings.env != "production":
        user = User(email="owner@tarjuman.local", name="Owner", password_hash=hash_password("change-me-owner"), is_active=True, email_verified=True, platform_role="SUPER_ADMIN")
        db.add(user)
        db.flush()
        db.add(WorkspaceMember(workspace_id=ws.id, user_id=user.id, role="owner"))
    db.commit()
    db.refresh(ws)
    return ws


def create_api_key(db: Session, *, workspace_id: str, created_by: str | None, name: str = "default", scopes: str = "*") -> tuple[str, APIKey]:
    raw = "tj_" + secrets.token_urlsafe(32)
    row = APIKey(workspace_id=workspace_id, created_by=created_by, name=name, key_hash=_hash_key(raw), scopes=scopes, active=True)
    db.add(row)
    db.commit()
    db.refresh(row)
    return raw, row


def _user_token(user_id: str, workspace_id: str) -> str:
    raw = f"{user_id}:{workspace_id}:{secrets.token_urlsafe(24)}"
    return "tju_" + raw


def parse_user_token(token: str) -> tuple[str, str] | None:
    if not token.startswith("tju_"):
        return None
    parts = token[4:].split(":", 2)
    if len(parts) < 2:
        return None
    return parts[0], parts[1]


def get_principal(
    request: Request,
    db: Session = Depends(get_db),
    authorization: str | None = Header(default=None),
    x_api_key: str | None = Header(default=None),
) -> Principal:
    token = None
    if x_api_key:
        token = x_api_key.strip()
    elif authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()

    if settings.auth_mode == "dev" and not token:
        ws = ensure_default_workspace(db)
        user = db.scalar(select(User).order_by(User.created_at.asc()))
        return Principal(workspace_id=ws.id, user_id=user.id if user else None, api_key_id=None, scopes={"*"}, role="owner", platform_role=getattr(user, "platform_role", "") if user else "")

    if not token:
        raise HTTPException(status_code=401, detail="Authentication required")

    if token.count(".") == 2:
        payload = decode_access_token(token)
        user_id = str(payload.get("sub") or "")
        workspace_id = str(payload.get("wid") or "")
        role = str(payload.get("role") or "member")
        user = db.scalar(select(User).where(User.id == user_id, User.is_active.is_(True)))
        member = db.scalar(select(WorkspaceMember).where(WorkspaceMember.user_id == user_id, WorkspaceMember.workspace_id == workspace_id))
        if not user or not member:
            raise HTTPException(status_code=401, detail="Invalid user session")
        if int(payload.get("tv") or 0) != int(getattr(user, "token_version", 0) or 0):
            raise HTTPException(status_code=401, detail="Session revoked")
        return Principal(workspace_id=workspace_id, user_id=user_id, api_key_id=None, scopes={"*"}, role=role, platform_role=getattr(user, "platform_role", "") or "")

    parsed = parse_user_token(token)
    if parsed:
        user_id, workspace_id = parsed
        user = db.scalar(select(User).where(User.id == user_id, User.is_active.is_(True)))
        member = db.scalar(select(WorkspaceMember).where(WorkspaceMember.user_id == user_id, WorkspaceMember.workspace_id == workspace_id))
        if user and member:
            return Principal(workspace_id=workspace_id, user_id=user_id, api_key_id=None, scopes={"*"}, role=member.role, platform_role=getattr(user, "platform_role", "") or "")

    row = db.scalar(select(APIKey).where(APIKey.key_hash == _hash_key(token), APIKey.active.is_(True)))
    if not row:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return Principal(workspace_id=row.workspace_id, user_id=row.created_by, api_key_id=row.id, scopes=set((row.scopes or "*").split(",")), role="api")
