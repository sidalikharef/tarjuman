from __future__ import annotations

import json
import time
import uuid
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, File, HTTPException, Request, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import __version__
from .auth import Principal, ensure_default_workspace, get_principal
from .db import Base, engine, get_db
from .models import Meeting, MeetingNote, ProcessingJob, Recording, TranscriptSegment, Translation
from .schemas import (
    HealthResponse,
    JobOut,
    MeetingCreate,
    MeetingOut,
    MeetingUpdate,
    NoteOut,
    SegmentOut,
    SummarizeRequest,
    SummarizeResponse,
    TranscribeResponse,
    TranslateRequest,
    TranslateResponse,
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


@app.middleware("http")
async def request_context(request: Request, call_next):
    rid = request.headers.get("x-request-id") or str(uuid.uuid4())
    start = time.time()
    ip = request.client.host if request.client else "unknown"
    key = f"{ip}:{request.url.path}"
    now = time.time()
    bucket = _rate.get(key)
    if not bucket or now - bucket[0] > 60:
        _rate[key] = [now, 1]
    else:
        bucket[1] += 1
        if bucket[1] > settings.rate_limit_per_minute:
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


@app.get("/v1/jobs/{job_id}", response_model=JobOut)
def get_job(job_id: str, db: Session = Depends(get_db), principal: Principal = Depends(get_principal)) -> JobOut:
    row = db.scalar(select(ProcessingJob).where(ProcessingJob.id == job_id, ProcessingJob.workspace_id == principal.workspace_id))
    if not row:
        raise HTTPException(status_code=404, detail="Job not found")
    return JobOut(id=row.id, kind=row.kind, status=row.status, meeting_id=row.meeting_id, input=row.input or {}, output=row.output or {}, error=row.error or "", created_at=row.created_at, updated_at=row.updated_at)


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
