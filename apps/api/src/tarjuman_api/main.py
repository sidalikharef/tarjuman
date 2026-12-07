from __future__ import annotations

import json
import time
import uuid
import secrets
import hashlib
from datetime import datetime, timedelta, timezone
import secrets
import hashlib
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import __version__
from .auth import Principal, create_access_token, create_api_key, ensure_default_workspace, ensure_workspace, get_principal, hash_password, issue_refresh_token, revoke_refresh_token, rotate_refresh_token, verify_password
from .db import Base, engine, get_db
from .models import APIKey, AuthAuditEvent, EmailVerificationToken, Meeting, MeetingNote, PasswordResetToken, ProcessingJob, Recording, RefreshToken, TranscriptSegment, Translation, User, Workspace, WorkspaceMember
from .schemas import (
    APIKeyCreateRequest,
    APIKeyCreatedResponse,
    APIKeyOut,
    HealthResponse,
    JobCreate,
    JobOut,
    LoginRequest,
    LogoutRequest,
    MeetingCreate,
    MeetingOut,
    MeetingUpdate,
    NoteOut,
    RefreshRequest,
    RegisterRequest,
    SegmentOut,
    SummarizeRequest,
    SummarizeResponse,
    TokenResponse,
    TranscribeResponse,
    TranslateRequest,
    TranslateResponse,
    UserOut,
)
from .services import LANGUAGES, list_models, local_transcribe, local_translate, make_job, summarize_text
from .settings import settings
from .storage import storage

from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    from .db import SessionLocal
    db = SessionLocal()
    try:
        ensure_default_workspace(db)
    finally:
        db.close()
    yield

app = FastAPI(title=settings.app_name, version=settings.version, openapi_url="/v1/openapi.json", docs_url="/docs", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


import asyncio

_rate = {}
_redis = None


async def _redis_client():
    global _redis
    if _redis is None:
        try:
            import redis.asyncio as aioredis
            client = aioredis.from_url(settings.redis_url, encoding="utf-8", decode_responses=True)
            await client.ping()
            _redis = client
        except Exception:
            _redis = False
    return _redis


async def _over_limit(key: str) -> bool:
    client = await _redis_client()
    if client:
        try:
            count = await client.incr(key)
            if count == 1:
                await client.expire(key, 60)
            return count > settings.rate_limit_per_minute
        except Exception:
            pass
    now = time.time()
    bucket = _rate.get(key)
    if not bucket or now - bucket[0] > 60:
        _rate[key] = [now, 1]
        return False
    bucket[1] += 1
    return bucket[1] > settings.rate_limit_per_minute


@app.middleware("http")
async def request_context(request: Request, call_next):
    rid = request.headers.get("x-request-id") or str(uuid.uuid4())
    start = time.time()
    ip = request.client.host if request.client else "unknown"
    key = f"ratelimit:{ip}:{request.url.path}"
    if await _over_limit(key):
        return JSONResponse(status_code=429, content={"error": {"message": "Rate limit exceeded", "code": 429, "request_id": rid}})
    try:
        response = await asyncio.wait_for(call_next(request), timeout=settings.request_timeout_seconds)
    except asyncio.TimeoutError:
        return JSONResponse(status_code=504, content={"error": {"message": "Request timed out", "code": 504, "request_id": rid}})
    response.headers["x-request-id"] = rid
    response.headers["x-response-time-ms"] = str(int((time.time() - start) * 1000))
    return response


@app.exception_handler(HTTPException)
async def http_error(_: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.detail, "code": exc.status_code}})



def _meeting_or_404(db: Session, principal: Principal, meeting_id: str) -> Meeting:
    m = db.scalar(select(Meeting).where(Meeting.id == meeting_id, Meeting.workspace_id == principal.workspace_id))
    if not m:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return m


def _meeting_out(m: Meeting) -> MeetingOut:
    return MeetingOut(
        id=m.id, title=m.title, description=m.description, state=m.state,
        source_language=m.source_language, target_language=m.target_language, summary_language=m.summary_language,
        folder=m.folder, tags=m.tags or [], favorite=bool(m.favorite), duration_seconds=float(m.duration_seconds or 0.0),
        created_at=m.created_at, updated_at=m.updated_at,
    )




def _audit(db: Session, *, event_type: str, workspace_id: str | None, user_id: str | None, ip: str, detail: dict[str, Any] | None = None) -> None:
    db.add(AuthAuditEvent(workspace_id=workspace_id, user_id=user_id, event_type=event_type, ip=ip, detail=detail or {}))


def _hash(raw: str) -> str:
    return hashlib.sha256(raw.encode('utf-8')).hexdigest()


@app.post('/v1/auth/register')
def register(req: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    email = req.email.strip().lower()
    existing = db.scalar(select(User).where(User.email == email))
    if existing:
        raise HTTPException(status_code=409, detail='Email already registered')
    slug = (req.workspace_name or 'workspace').strip().lower().replace(' ', '-')[:80] or f'ws-{secrets.token_hex(3)}'
    base = slug
    i = 1
    from .models import Workspace
    while db.scalar(select(Workspace).where(Workspace.slug == slug)):
        i += 1
        slug = f"{base}-{i}"
    ws = ensure_workspace(db, slug=slug, name=req.workspace_name or 'My Workspace')
    user = User(email=email, name=req.name or email.split('@')[0], password_hash=hash_password(req.password), email_verified=False, is_active=True)
    db.add(user)
    db.flush()
    db.add(WorkspaceMember(workspace_id=ws.id, user_id=user.id, role='owner'))
    verify_raw = 'tjv_' + secrets.token_urlsafe(32)
    db.add(EmailVerificationToken(user_id=user.id, token_hash=_hash(verify_raw), expires_at=datetime.now(timezone.utc)+timedelta(hours=24)))
    _audit(db, event_type='register', workspace_id=ws.id, user_id=user.id, ip=request.client.host if request.client else '', detail={'email': email})
    db.commit()
    access = create_access_token(user_id=user.id, workspace_id=ws.id, role='owner')
    refresh = issue_refresh_token(db, user_id=user.id, workspace_id=ws.id)
    return {'user': UserOut(id=user.id, email=user.email, name=user.name, email_verified=user.email_verified, is_active=user.is_active).model_dump(), 'tokens': TokenResponse(access_token=access, refresh_token=refresh, workspace_id=ws.id, user_id=user.id).model_dump(), 'verification_token_dev': verify_raw}


@app.post('/v1/auth/verify-email')
def verify_email(token: str, db: Session = Depends(get_db)):
    row = db.scalar(select(EmailVerificationToken).where(EmailVerificationToken.token_hash == _hash(token)))
    if not row or row.used_at or (row.expires_at if row.expires_at.tzinfo else row.expires_at.replace(tzinfo=timezone.utc)) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail='Invalid verification token')
    user = db.get(User, row.user_id)
    if not user:
        raise HTTPException(status_code=400, detail='Invalid verification token')
    user.email_verified = True
    row.used_at = datetime.now(timezone.utc)
    db.add(user); db.add(row); db.commit()
    return {'ok': True}


@app.post('/v1/auth/login', response_model=TokenResponse)
def login(req: LoginRequest, request: Request, db: Session = Depends(get_db)):
    email = req.email.strip().lower()
    user = db.scalar(select(User).where(User.email == email, User.is_active.is_(True)))
    if not user or not verify_password(user.password_hash, req.password):
        raise HTTPException(status_code=401, detail='Invalid credentials')
    q = select(WorkspaceMember).where(WorkspaceMember.user_id == user.id)
    if req.workspace_slug:
        from .models import Workspace
        ws = db.scalar(select(Workspace).where(Workspace.slug == req.workspace_slug))
        if not ws:
            raise HTTPException(status_code=404, detail='Workspace not found')
        q = q.where(WorkspaceMember.workspace_id == ws.id)
    member = db.scalar(q.order_by(WorkspaceMember.created_at.asc()))
    if not member:
        raise HTTPException(status_code=403, detail='No workspace membership')
    _audit(db, event_type='login', workspace_id=member.workspace_id, user_id=user.id, ip=request.client.host if request.client else '', detail={})
    db.commit()
    return TokenResponse(access_token=create_access_token(user_id=user.id, workspace_id=member.workspace_id, role=member.role), refresh_token=issue_refresh_token(db, user_id=user.id, workspace_id=member.workspace_id), workspace_id=member.workspace_id, user_id=user.id)


@app.post('/v1/auth/refresh', response_model=TokenResponse)
def refresh(req: RefreshRequest, db: Session = Depends(get_db)):
    new_raw, row = rotate_refresh_token(db, req.refresh_token)
    member = db.scalar(select(WorkspaceMember).where(WorkspaceMember.user_id == row.user_id, WorkspaceMember.workspace_id == row.workspace_id))
    if not member:
        raise HTTPException(status_code=401, detail='Invalid refresh token')
    return TokenResponse(access_token=create_access_token(user_id=row.user_id, workspace_id=row.workspace_id, role=member.role), refresh_token=new_raw, workspace_id=row.workspace_id, user_id=row.user_id)


@app.post('/v1/auth/logout')
def logout(req: LogoutRequest, db: Session = Depends(get_db)):
    revoke_refresh_token(db, req.refresh_token)
    return {'ok': True}


@app.get('/v1/auth/me')
def me(principal: Principal = Depends(get_principal), db: Session = Depends(get_db)):
    if not principal.user_id:
        return {'user': None, 'workspace_id': principal.workspace_id, 'role': principal.role, 'api_key_id': principal.api_key_id}
    user = db.get(User, principal.user_id)
    if not user:
        raise HTTPException(status_code=404, detail='User not found')
    return {'user': UserOut(id=user.id, email=user.email, name=user.name, email_verified=user.email_verified, is_active=user.is_active).model_dump(), 'workspace_id': principal.workspace_id, 'role': principal.role}


@app.post('/v1/api-keys', response_model=APIKeyCreatedResponse)
def create_key(req: APIKeyCreateRequest, principal: Principal = Depends(get_principal), db: Session = Depends(get_db)):
    raw, row = create_api_key(db, workspace_id=principal.workspace_id, created_by=principal.user_id, name=req.name, scopes=req.scopes)
    return APIKeyCreatedResponse(id=row.id, name=row.name, scopes=row.scopes, active=row.active, created_at=row.created_at, last_used_at=row.last_used_at, key=raw)


@app.get('/v1/api-keys', response_model=list[APIKeyOut])
def list_keys(principal: Principal = Depends(get_principal), db: Session = Depends(get_db)):
    rows = db.scalars(select(APIKey).where(APIKey.workspace_id == principal.workspace_id).order_by(APIKey.created_at.desc())).all()
    return [APIKeyOut(id=r.id, name=r.name, scopes=r.scopes, active=r.active, created_at=r.created_at, last_used_at=r.last_used_at) for r in rows]


@app.delete('/v1/api-keys/{key_id}')
def revoke_key(key_id: str, principal: Principal = Depends(get_principal), db: Session = Depends(get_db)):
    row = db.scalar(select(APIKey).where(APIKey.id == key_id, APIKey.workspace_id == principal.workspace_id))
    if not row:
        raise HTTPException(status_code=404, detail='API key not found')
    row.active = False
    db.add(row); db.commit()
    return {'ok': True}
@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(ok=True, service="tarjuman-api", version=__version__)


@app.get("/ready")
def ready(db: Session = Depends(get_db)) -> dict[str, Any]:
    try:
        db.execute(select(Meeting.id).limit(1))
        return {"ok": True, "database": True}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database not ready: {e}")


@app.get("/v1/languages")
def languages() -> list[dict[str, str]]:
    return LANGUAGES


@app.get("/v1/models")
def models() -> list[dict[str, Any]]:
    return list_models()


@app.post("/v1/translate", response_model=TranslateResponse)
def translate(req: TranslateRequest, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> TranslateResponse:
    res = local_translate(req.text, req.source_language, req.target_language)
    if not res.get("ok"):
        raise HTTPException(status_code=503, detail=res.get("error") or "Translation unavailable")
    if req.meeting_id:
        m = _meeting_or_404(db, principal, req.meeting_id)
        db.add(Translation(meeting_id=m.id, source_text=req.text, translated_text=res["text"], source_lang=req.source_language, target_lang=req.target_language, provider=res.get("provider", "local")))
        db.commit()
    return TranslateResponse(text=res["text"], source_language=req.source_language, target_language=req.target_language, provider=res.get("provider", "local"))


@app.post("/v1/transcribe", response_model=TranscribeResponse)
async def transcribe(
    request: Request,
    file: UploadFile | None = File(default=None),
    meeting_id: str | None = None,
    language: str | None = None,
    db: Session = Depends(get_db),
    principal: Principal = Depends(get_principal),
) -> TranscribeResponse:
    data = b""
    filename = "audio.wav"
    if file is not None:
        data = await file.read()
        filename = file.filename or filename
    else:
        data = await request.body()
        filename = request.headers.get("x-filename", filename)
    if not data:
        raise HTTPException(status_code=400, detail="Audio data is required")
    suffix = Path(filename).suffix or ".wav"
    path = storage.root / f"uploads/{uuid.uuid4()}{suffix}"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    res = local_transcribe(str(path), language=language)
    if not res.get("ok"):
        raise HTTPException(status_code=503, detail=res.get("error") or "Transcription unavailable")
    segs = []
    if meeting_id:
        m = _meeting_or_404(db, principal, meeting_id)
        for s in res.get("segments") or []:
            seg = TranscriptSegment(meeting_id=m.id, t=float(s.get("start") or 0.0), speaker="speaker", src=str(s.get("text") or "").strip(), src_lang=res.get("language") or (language or ""))
            db.add(seg)
            segs.append(seg)
        if not segs and res.get("text"):
            seg = TranscriptSegment(meeting_id=m.id, t=0.0, speaker="speaker", src=res["text"], src_lang=res.get("language") or (language or ""))
            db.add(seg)
            segs.append(seg)
        db.commit()
    return TranscribeResponse(text=res.get("text", ""), language=res.get("language") or (language or ""), segments=res.get("segments") or [], meeting_id=meeting_id)


@app.post("/v1/summarize", response_model=SummarizeResponse)
def summarize(req: SummarizeRequest, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> SummarizeResponse:
    text = req.text or ""
    if req.meeting_id:
        m = _meeting_or_404(db, principal, req.meeting_id)
        segs = db.scalars(select(TranscriptSegment).where(TranscriptSegment.meeting_id == m.id).order_by(TranscriptSegment.t.asc())).all()
        if segs:
            text = "\n".join(s.src for s in segs if s.src)
        out = summarize_text(text)
        note = MeetingNote(meeting_id=m.id, title=m.title, summary=out["summary"], markdown=out["summary"], language=req.language or "")
        db.add(note)
        job = make_job(db, principal.workspace_id, "summarize", m.id, {"language": req.language})
        job.output = out
        db.commit()
        return SummarizeResponse(meeting_id=m.id, summary=out["summary"], action_items=out["action_items"])
    out = summarize_text(text)
    return SummarizeResponse(meeting_id=None, summary=out["summary"], action_items=out["action_items"])


@app.post("/v1/meetings", response_model=MeetingOut)
def create_meeting(req: MeetingCreate, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> MeetingOut:
    m = Meeting(workspace_id=principal.workspace_id, created_by=principal.user_id, title=req.title, description=req.description, source_language=req.source_language, target_language=req.target_language, summary_language=req.summary_language, folder=req.folder, tags=req.tags)
    db.add(m)
    db.commit()
    db.refresh(m)
    return _meeting_out(m)


@app.get("/v1/meetings", response_model=list[MeetingOut])
def list_meetings(db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> list[MeetingOut]:
    rows = db.scalars(select(Meeting).where(Meeting.workspace_id == principal.workspace_id, Meeting.deleted_at.is_(None)).order_by(Meeting.created_at.desc())).all()
    return [_meeting_out(m) for m in rows]


@app.get("/v1/meetings/{meeting_id}", response_model=MeetingOut)
def get_meeting(meeting_id: str, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> MeetingOut:
    return _meeting_out(_meeting_or_404(db, principal, meeting_id))


@app.patch("/v1/meetings/{meeting_id}", response_model=MeetingOut)
def update_meeting(meeting_id: str, req: MeetingUpdate, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> MeetingOut:
    m = _meeting_or_404(db, principal, meeting_id)
    for k, v in req.model_dump(exclude_unset=True).items():
        setattr(m, k, v)
    db.commit()
    db.refresh(m)
    return _meeting_out(m)


@app.delete("/v1/meetings/{meeting_id}")
def delete_meeting(meeting_id: str, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> dict[str, Any]:
    m = _meeting_or_404(db, principal, meeting_id)
    db.delete(m)
    db.commit()
    return {"ok": True}


@app.post("/v1/meetings/{meeting_id}/audio")
async def upload_audio(meeting_id: str, file: UploadFile = File(...), db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> dict[str, Any]:
    m = _meeting_or_404(db, principal, meeting_id)
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty audio upload")
    name = file.filename or "audio.wav"
    key = f"meetings/{m.workspace_id}/{m.id}/{uuid.uuid4()}-{name}"
    storage.put_bytes(key, data, file.content_type or 'application/octet-stream')
    rec = Recording(meeting_id=m.id, storage_key=key, filename=name, content_type=file.content_type or "application/octet-stream", size_bytes=len(data))
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {"ok": True, "recording_id": rec.id, "storage_key": key, "size_bytes": len(data)}


@app.get("/v1/meetings/{meeting_id}/transcript", response_model=list[SegmentOut])
def get_transcript(meeting_id: str, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> list[SegmentOut]:
    _meeting_or_404(db, principal, meeting_id)
    rows = db.scalars(select(TranscriptSegment).where(TranscriptSegment.meeting_id == meeting_id).order_by(TranscriptSegment.t.asc())).all()
    return [SegmentOut(id=s.id, t=s.t, speaker=s.speaker, src=s.src, src_lang=s.src_lang, dst=s.dst, dst_lang=s.dst_lang, created_at=s.created_at) for s in rows]


@app.get("/v1/meetings/{meeting_id}/translations")
def get_translations(meeting_id: str, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> list[dict[str, Any]]:
    _meeting_or_404(db, principal, meeting_id)
    rows = db.scalars(select(Translation).where(Translation.meeting_id == meeting_id).order_by(Translation.created_at.asc())).all()
    return [{"id": t.id, "source_text": t.source_text, "translated_text": t.translated_text, "source_lang": t.source_lang, "target_lang": t.target_lang, "provider": t.provider, "created_at": t.created_at} for t in rows]


@app.get("/v1/meetings/{meeting_id}/notes", response_model=list[NoteOut])
def get_notes(meeting_id: str, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> list[NoteOut]:
    _meeting_or_404(db, principal, meeting_id)
    rows = db.scalars(select(MeetingNote).where(MeetingNote.meeting_id == meeting_id).order_by(MeetingNote.created_at.desc())).all()
    return [NoteOut(id=n.id, title=n.title, summary=n.summary, markdown=n.markdown, language=n.language, created_at=n.created_at) for n in rows]


def _job_out(row: ProcessingJob) -> JobOut:
    return JobOut(id=row.id, kind=row.kind, status=row.status, progress=row.progress or 0, cancel_requested=bool(row.cancel_requested), meeting_id=row.meeting_id, input=row.input or {}, output=row.output or {}, error=row.error or "", created_at=row.created_at, updated_at=row.updated_at)


@app.post("/v1/jobs", response_model=JobOut)
def create_job(req: JobCreate, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> JobOut:
    if req.meeting_id:
        _meeting_or_404(db, principal, req.meeting_id)
    if req.idempotency_key:
        existing = db.scalar(select(ProcessingJob).where(ProcessingJob.workspace_id == principal.workspace_id, ProcessingJob.idempotency_key == req.idempotency_key))
        if existing:
            return _job_out(existing)
    job = ProcessingJob(workspace_id=principal.workspace_id, meeting_id=req.meeting_id, kind=req.kind, status="queued", progress=0, idempotency_key=req.idempotency_key, cancel_requested=False, input=req.input, output={})
    db.add(job)
    db.commit()
    db.refresh(job)
    from .tasks import enqueue_job, process_job
    if settings.jobs_eager:
        process_job.apply(args=[job.id])
        db.refresh(job)
    else:
        try:
            enqueue_job(job.id)
        except Exception as exc:
            job.status = "failed"
            job.error = f"queue unavailable: {exc}"[:1000]
            db.commit()
            raise HTTPException(status_code=503, detail="Job queue unavailable") from exc
    return _job_out(job)


@app.post("/v1/jobs/{job_id}/cancel", response_model=JobOut)
def cancel_job_endpoint(job_id: str, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> JobOut:
    row = db.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id, ProcessingJob.workspace_id == principal.workspace_id))
    if not row:
        raise HTTPException(status_code=404, detail="Job not found")
    row.cancel_requested = True
    if row.status in ("queued", "processing"):
        row.status = "cancelled"
        row.error = "cancelled by user"
    db.add(row)
    db.commit()
    from .tasks import cancel_job
    try:
        cancel_job(row.id)
    except Exception:
        pass
    db.refresh(row)
    return _job_out(row)


@app.get("/v1/jobs/{job_id}", response_model=JobOut)
def get_job(job_id: str, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> JobOut:
    row = db.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id, ProcessingJob.workspace_id == principal.workspace_id))
    if not row:
        raise HTTPException(status_code=404, detail="Job not found")
    return _job_out(row)


@app.websocket("/v1/realtime")
async def realtime(ws: WebSocket):
    await ws.accept()
    try:
        while True:
            msg = await ws.receive_text()
            try:
                data = json.loads(msg)
            except Exception:
                data = {"type": "text", "text": msg}
            if data.get("type") == "translate":
                res = local_translate(str(data.get("text") or ""), str(data.get("source_language") or "auto"), str(data.get("target_language") or "en"))
                await ws.send_json({"type": "translation", "ok": bool(res.get("ok")), "text": res.get("text", ""), "error": res.get("error")})
            elif data.get("type") == "ping":
                await ws.send_json({"type": "pong"})
            else:
                await ws.send_json({"type": "error", "message": "Unsupported realtime message"})
    except WebSocketDisconnect:
        return
