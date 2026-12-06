from __future__ import annotations

import hashlib
import secrets
from dataclasses import dataclass

from fastapi import Depends, Header, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import get_db
from .models import APIKey, User, Workspace, WorkspaceMember
from .settings import settings


@dataclass
class Principal:
    workspace_id: str
    user_id: str | None
    api_key_id: str | None
    scopes: set[str]


def _hash_key(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def ensure_default_workspace(db: Session) -> Workspace:
    ws = db.scalar(select(Workspace).where(Workspace.slug == settings.default_workspace))
    if ws:
        return ws
    ws = Workspace(slug=settings.default_workspace, name="Default Workspace")
    db.add(ws)
    db.flush()
    user = User(email="owner@tarjuman.local", name="Owner")
    db.add(user)
    db.flush()
    db.add(WorkspaceMember(workspace_id=ws.id, user_id=user.id, role="owner"))
    db.commit()
    db.refresh(ws)
    return ws


def create_api_key(db: Session, workspace_id: str, name: str = "default", scopes: str = "*") -> tuple[str, APIKey]:
    raw = "tj_" + secrets.token_urlsafe(32)
    row = APIKey(workspace_id=workspace_id, name=name, key_hash=_hash_key(raw), scopes=scopes, active=True)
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
        return Principal(workspace_id=ws.id, user_id=user.id if user else None, api_key_id=None, scopes={"*"})

    if not token:
        raise HTTPException(status_code=401, detail="Authentication required")

    parsed = parse_user_token(token)
    if parsed:
        user_id, workspace_id = parsed
        user = db.scalar(select(User).where(User.id == user_id, User.is_active.is_(True)))
        member = db.scalar(select(WorkspaceMember).where(WorkspaceMember.user_id == user_id, WorkspaceMember.workspace_id == workspace_id))
        if user and member:
            return Principal(workspace_id=workspace_id, user_id=user_id, api_key_id=None, scopes={"*"})

    row = db.scalar(select(APIKey).where(APIKey.key_hash == _hash_key(token), APIKey.active.is_(True)))
    if not row:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return Principal(workspace_id=row.workspace_id, user_id=None, api_key_id=row.id, scopes=set((row.scopes or "*").split(",")))
