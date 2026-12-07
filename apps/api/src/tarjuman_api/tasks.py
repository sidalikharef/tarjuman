from __future__ import annotations

import traceback
from pathlib import Path
from typing import Any

from celery import Celery
from celery.exceptions import SoftTimeLimitExceeded
from sqlalchemy import select

from .db import session_scope
from .models import ActionItem, Meeting, MeetingNote, ProcessingJob, TranscriptSegment, Translation
from .services import local_transcribe, local_translate, summarize_text
from .settings import settings

celery_app = Celery("tarjuman", broker=settings.redis_url, backend=settings.redis_url)
celery_app.conf.update(
    task_acks_late=True,
    worker_prefetch_multiplier=1,
    task_track_started=True,
    task_time_limit=settings.job_time_limit_seconds,
    task_soft_time_limit=max(30, settings.job_time_limit_seconds - 15),
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    broker_connection_retry_on_startup=True,
)


def _set(db, job: ProcessingJob, *, status: str | None = None, progress: int | None = None, output: dict | None = None, error: str | None = None) -> None:
    if status is not None:
        job.status = status
    if progress is not None:
        job.progress = progress
    if output is not None:
        job.output = output
    if error is not None:
        job.error = error
    db.add(job)
    db.commit()


def _run_translate(db, job: ProcessingJob, payload: dict[str, Any]) -> dict[str, Any]:
    text = str(payload.get("text") or "")
    source = str(payload.get("source_language") or "auto")
    target = str(payload.get("target_language") or "en")
    res = local_translate(text, source, target)
    if not res.get("ok"):
        raise RuntimeError(res.get("error") or "translation failed")
    meeting_id = job.meeting_id
    if meeting_id:
        db.add(Translation(meeting_id=meeting_id, source_text=text, translated_text=res["text"], source_lang=source, target_lang=target, provider=res.get("provider", "local")))
        db.commit()
    return {"text": res["text"], "provider": res.get("provider", "local")}


def _run_transcribe(db, job: ProcessingJob, payload: dict[str, Any]) -> dict[str, Any]:
    audio_path = str(payload.get("audio_path") or "")
    if not audio_path:
        raise RuntimeError("audio_path is required")
    path = Path(audio_path)
    if not path.is_absolute():
        path = Path(__file__).resolve().parents[4] / path
    res = local_transcribe(str(path), language=payload.get("language"))
    if not res.get("ok"):
        raise RuntimeError(res.get("error") or "transcription failed")
    meeting_id = job.meeting_id
    if meeting_id:
        for s in res.get("segments") or []:
            db.add(TranscriptSegment(meeting_id=meeting_id, t=float(s.get("start") or 0.0), speaker="speaker", src=str(s.get("text") or "").strip(), src_lang=res.get("language") or ""))
        if not res.get("segments") and res.get("text"):
            db.add(TranscriptSegment(meeting_id=meeting_id, t=0.0, speaker="speaker", src=res["text"], src_lang=res.get("language") or ""))
        db.commit()
    return {"text": res.get("text", ""), "language": res.get("language", ""), "segments": res.get("segments") or []}


def _run_summarize(db, job: ProcessingJob, payload: dict[str, Any]) -> dict[str, Any]:
    text = str(payload.get("text") or "")
    if job.meeting_id and not text:
        segs = db.scalars(select(TranscriptSegment).where(TranscriptSegment.meeting_id == job.meeting_id).order_by(TranscriptSegment.t.asc())).all()
        text = "\n".join(s.src for s in segs if s.src)
    out = summarize_text(text)
    if job.meeting_id:
        meeting = db.get(Meeting, job.meeting_id)
        db.add(MeetingNote(meeting_id=job.meeting_id, title=meeting.title if meeting else "", summary=out["summary"], markdown=out["summary"], language=str(payload.get("language") or "")))
        for item in out["action_items"]:
            db.add(ActionItem(meeting_id=job.meeting_id, text=item))
        db.commit()
    return out


RUNNERS = {"translate": _run_translate, "transcribe": _run_transcribe, "summarize": _run_summarize, "audio": _run_transcribe}


@celery_app.task(bind=True, max_retries=3, autoretry_for=(Exception,), retry_backoff=True, retry_jitter=True)
def process_job(self, job_id: str) -> dict[str, Any]:
    with session_scope() as db:
        job = db.get(ProcessingJob, job_id)
        if job is None:
            return {"ok": False, "error": "job not found"}
        if job.status in ("completed", "cancelled", "failed"):
            return {"ok": job.status == "completed", "status": job.status}
        if job.cancel_requested:
            _set(db, job, status="cancelled", error="cancelled by user")
            return {"ok": False, "status": "cancelled"}
        _set(db, job, status="processing", progress=10)
        try:
            payload = dict(job.input or {})
            if job.kind == "batch":
                results = []
                items = payload.get("items") or []
                for index, item in enumerate(items):
                    if job.cancel_requested:
                        _set(db, job, status="cancelled", progress=int(100 * index / max(1, len(items))))
                        return {"ok": False, "status": "cancelled"}
                    kind = str(item.get("kind") or "")
                    runner = RUNNERS.get(kind)
                    if runner is None:
                        raise RuntimeError(f"unsupported batch item kind: {kind}")
                    results.append(runner(db, job, item))
                    _set(db, job, progress=int(10 + 80 * (index + 1) / max(1, len(items))))
                _set(db, job, status="completed", progress=100, output={"items": results})
                return {"ok": True, "items": results}
            runner = RUNNERS.get(job.kind)
            if runner is None:
                raise RuntimeError(f"unsupported job kind: {job.kind}")
            result = runner(db, job, payload)
            _set(db, job, status="completed", progress=100, output=result)
            return {"ok": True, "result": result}
        except SoftTimeLimitExceeded:
            _set(db, job, status="failed", error="job timed out")
            raise
        except Exception as exc:
            if self.request.retries >= self.max_retries:
                _set(db, job, status="failed", error=(traceback.format_exc() or str(exc))[-2000:])
            else:
                _set(db, job, status="queued", error=str(exc)[-500:])
            raise


def enqueue_job(job_id: str) -> None:
    process_job.delay(job_id)


def cancel_job(job_id: str) -> None:
    celery_app.control.revoke(job_id, terminate=False)
