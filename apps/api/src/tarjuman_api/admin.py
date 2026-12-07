from __future__ import annotations

import argparse
import getpass
import os

from sqlalchemy import func, select

from .auth import ensure_default_workspace, hash_password
from .db import Base, SessionLocal, engine
from .models import APIKey, Meeting, ProcessingJob, Recording, User, Workspace, WorkspaceMember


def bootstrap(email: str, password: str, name: str = "Administrator") -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        ws = ensure_default_workspace(db)
        email = email.strip().lower()
        user = db.scalar(select(User).where(User.email == email))
        if user is None:
            user = User(email=email, name=name or email.split("@")[0], password_hash=hash_password(password), email_verified=True, is_active=True, platform_role="SUPER_ADMIN")
            db.add(user)
            db.flush()
            db.add(WorkspaceMember(workspace_id=ws.id, user_id=user.id, role="owner"))
        else:
            user.password_hash = hash_password(password)
            user.is_active = True
            user.email_verified = True
            user.platform_role = "SUPER_ADMIN"
            db.add(user)
            member = db.scalar(select(WorkspaceMember).where(WorkspaceMember.user_id == user.id, WorkspaceMember.workspace_id == ws.id))
            if member is None:
                db.add(WorkspaceMember(workspace_id=ws.id, user_id=user.id, role="owner"))
        db.commit()
        print(f"SUPER_ADMIN ready: {email} workspace={ws.slug}")
    finally:
        db.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Bootstrap Tarjuman SUPER_ADMIN")
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", default="Administrator")
    parser.add_argument("--password-env", default="TARJUMAN_BOOTSTRAP_ADMIN_PASSWORD")
    args = parser.parse_args()
    password = os.environ.get(args.password_env) or getpass.getpass("Admin password: ")
    if len(password) < 10:
        raise SystemExit("Password must be at least 10 characters")
    bootstrap(args.email, password, args.name)


if __name__ == "__main__":
    main()
