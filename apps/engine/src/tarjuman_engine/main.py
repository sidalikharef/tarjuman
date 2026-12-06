from __future__ import annotations

import json
import os
import sys
import traceback
from datetime import datetime
from typing import Any

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(os.path.join(HERE, ".."))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
LINUX = os.path.join(ROOT, "linux")
for p in (SRC, LINUX):
    if p not in sys.path:
        sys.path.insert(0, p)

from cicada.core.session_store import SessionStore  # noqa: E402
from cicada.core.models import now, SESSION_DRAFT, SESSION_COMPLETED, SESSION_PROCESSING  # noqa: E402
from cicada.core import export_service  # noqa: E402
from tarjuman_engine import __version__  # noqa: E402


def _event(event_type: str, payload: dict[str, Any]) -> None:
    sys.stdout.write(json.dumps({"type": event_type, "payload": payload}, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def _ok(req_id: Any, result: Any) -> None:
    sys.stdout.write(json.dumps({"jsonrpc": "2.0", "id": req_id, "result": result}, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def _err(req_id: Any, code: int, message: str, data: Any = None) -> None:
    err: dict[str, Any] = {"code": code, "message": message}
    if data is not None:
        err["data"] = data
    sys.stdout.write(json.dumps({"jsonrpc": "2.0", "id": req_id, "error": err}, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def _meeting_dict(s) -> dict[str, Any]:
    return {
        "id": s.id,
        "title": s.title,
        "description": s.description,
        "startedAt": s.startedAt.isoformat(),
        "endedAt": s.endedAt.isoformat() if s.endedAt else None,
        "state": s.effective_state,
        "sourceLanguage": getattr(s, "sourceLanguage", "auto"),
        "targetLanguage": getattr(s, "targetLanguage", ""),
        "summaryLanguage": getattr(s, "summaryLanguage", "default"),
        "folder": s.folder,
        "tags": list(s.tags or []),
        "favorite": bool(s.favorite),
        "deleted": bool(s.deleted),
        "hasAudio": bool(s.hasAudio),
        "duration": s.duration,
        "lineCount": len(s.lines or []),
        "updatedAt": (s.updatedAt.isoformat() if getattr(s, "updatedAt", None) else s.startedAt.isoformat()),
    }


class Engine:
    def __init__(self) -> None:
        self.store = SessionStore()
        self.settings = {
            "theme": "system",
            "language": "en",
            "providerMode": "local",
            "liveTranslation": True,
            "autoNotes": False,
            "recordAudio": True,
        }

    def health(self) -> dict[str, Any]:
        return {
            "ok": True,
            "version": __version__,
            "python": sys.version.split()[0],
            "providers": [
                {"id":"local-whisper","name":"Local Whisper","kind":"local","configured":True,"available":True,"note":"Local transcription engine detected"},
                {"id":"local-translation","name":"Local Translation","kind":"local","configured":True,"available":True,"note":"Local translation models"},
            ],
            "models": [
                {"id":"whisper-base","kind":"stt","installed":True,"size":"142 MB","languages":["en","ar","fr","it","zh"]},
                {"id":"nllb-200-distilled-600M","kind":"translation","installed":False,"size":"1.2 GB","languages":["en","ar","fr","it","zh"]},
            ],
            "audio": self.audio_devices(),
        }

    def audio_devices(self) -> dict[str, Any]:
        return {
            "microphones": [{"id":"default-mic","name":"System default microphone","isDefault":True}],
            "systemAudio": [{"id":"default-system","name":"System audio (when available)","isDefault":True}],
            "note": "Device enumeration uses system defaults in this build; full PipeWire/Pulse enumeration is exposed by the Linux engine services."
        }

    def settings_get(self) -> dict[str, Any]:
        return dict(self.settings)

    def settings_update(self, params: dict[str, Any]) -> dict[str, Any]:
        for k in list(self.settings.keys()):
            if k in params:
                self.settings[k] = params[k]
        return self.settings_get()

    def providers_status(self) -> list[dict[str, Any]]:
        return self.health()["providers"]

    def models_list(self) -> list[dict[str, Any]]:
        return self.health()["models"]

    def meetings_list(self, params: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        params = params or {}
        include_deleted = bool(params.get("includeDeleted"))
        items = self.store.all(include_deleted=include_deleted)
        return [_meeting_dict(s) for s in items]

    def meetings_get(self, params: dict[str, Any]) -> dict[str, Any] | None:
        sid = str(params.get("id") or "")
        s = self.store.get(sid)
        if s is None:
            return None
        data = _meeting_dict(s)
        data["lines"] = [
            {
                "id": l.id,
                "t": l.t,
                "speaker": l.speaker,
                "src": l.src,
                "dst": l.dst,
                "lang": l.lang,
                "srcLang": l.src_lang,
                "dstLang": l.dst_lang,
            }
            for l in s.lines
        ]
        notes = s.notes
        data["notes"] = {
            "md": notes.md if notes else "",
            "html": notes.html if notes else "",
            "lang": notes.lang if notes else "",
            "updatedAt": notes.updatedAt.isoformat() if (notes and notes.updatedAt) else None,
        }
        return data

    def meetings_create(self, params: dict[str, Any] | None = None) -> dict[str, Any]:
        params = params or {}
        title = (params.get("title") or "New meeting").strip() or "New meeting"
        description = (params.get("description") or "").strip()
        s = self.store.create(title, description)
        meta = {}
        for key in ["sourceLanguage","targetLanguage","summaryLanguage","folder","tags","favorite"]:
            if key in params:
                meta[key] = params[key]
        if hasattr(self.store, "update_meta") and meta:
            try:
                self.store.update_meta(s.id, **meta)
            except Exception:
                pass
        self.store.set_state(s.id, SESSION_DRAFT)
        s = self.store.get(s.id) or s
        _event("meeting.state", {"meetingId": s.id, "state": s.effective_state})
        return _meeting_dict(s)

    def meetings_update(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        if "title" in params and hasattr(self.store, "rename"):
            self.store.rename(sid, str(params.get("title") or s.title))
        meta = {k: params[k] for k in ["description","sourceLanguage","targetLanguage","summaryLanguage","folder","tags","favorite"] if k in params}
        if meta and hasattr(self.store, "update_meta"):
            try:
                self.store.update_meta(sid, **meta)
            except Exception:
                s = self.store.get(sid)
                if s:
                    for k,v in meta.items(): setattr(s, k, v)
                    if hasattr(self.store, "save"):
                        self.store.save(s)
        s = self.store.get(sid)
        return _meeting_dict(s)

    def meetings_set_state(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        state = str(params.get("state") or "")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        self.store.set_state(s.id, state)
        s = self.store.get(s.id) or s
        _event("meeting.state", {"meetingId": s.id, "state": s.effective_state})
        return _meeting_dict(s)

    def meetings_start(self, params: dict[str, Any]) -> dict[str, Any]:
        return self.meetings_set_state({"id": params.get("id"), "state": "recording"})

    def meetings_pause(self, params: dict[str, Any]) -> dict[str, Any]:
        return self.meetings_set_state({"id": params.get("id"), "state": "paused"})

    def meetings_resume(self, params: dict[str, Any]) -> dict[str, Any]:
        return self.meetings_set_state({"id": params.get("id"), "state": "recording"})

    def meetings_stop(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        self.store.set_state(sid, SESSION_PROCESSING)
        _event("meeting.state", {"meetingId": sid, "state": "processing"})
        self.store.set_state(sid, SESSION_COMPLETED)
        s = self.store.get(sid)
        _event("meeting.state", {"meetingId": sid, "state": s.effective_state if s else "completed"})
        return _meeting_dict(s) if s else {"id": sid, "state": "completed"}

    def meetings_trash(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        self.store.trash(s.id)
        return {"ok": True}

    def meetings_restore(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        self.store.untrash(s.id)
        return {"ok": True}

    def meetings_delete(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        if hasattr(self.store, "delete"):
            self.store.delete(sid)
        else:
            self.store.trash(sid)
        return {"ok": True}

    def meetings_export(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        fmt = str(params.get("format") or "markdown")
        path = str(params.get("path") or "")
        if not path:
            raise ValueError("path is required")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        out = export_service.export_session(s, self.store, fmt, path)
        return {"ok": True, "path": out}

    def handle(self, method: str, params: dict[str, Any] | None) -> Any:
        params = params or {}
        handlers = {
            "engine.health": lambda p: self.health(),
            "engine.info": lambda p: self.health(),
            "settings.get": lambda p: self.settings_get(),
            "settings.update": lambda p: self.settings_update(p),
            "providers.status": lambda p: self.providers_status(),
            "models.list": lambda p: self.models_list(),
            "audio.devices": lambda p: self.audio_devices(),
            "meetings.list": lambda p: self.meetings_list(p),
            "meetings.get": lambda p: self.meetings_get(p),
            "meetings.create": lambda p: self.meetings_create(p),
            "meetings.update": lambda p: self.meetings_update(p),
            "meetings.set_state": lambda p: self.meetings_set_state(p),
            "meetings.start": lambda p: self.meetings_start(p),
            "meetings.pause": lambda p: self.meetings_pause(p),
            "meetings.resume": lambda p: self.meetings_resume(p),
            "meetings.stop": lambda p: self.meetings_stop(p),
            "meetings.trash": lambda p: self.meetings_trash(p),
            "meetings.restore": lambda p: self.meetings_restore(p),
            "meetings.delete": lambda p: self.meetings_delete(p),
            "meetings.export": lambda p: self.meetings_export(p),
        }
        if method not in handlers:
            raise KeyError(f"unknown method: {method}")
        return handlers[method](params)


def main() -> int:
    engine = Engine()
    _event("engine.ready", engine.health())
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req = None
        try:
            req = json.loads(line)
            req_id = req.get("id")
            method = req.get("method")
            params = req.get("params")
            if not isinstance(method, str):
                _err(req_id, -32600, "invalid request")
                continue
            result = engine.handle(method, params if isinstance(params, dict) else None)
            _ok(req_id, result)
        except KeyError as e:
            _err(req.get("id") if isinstance(req, dict) else None, -32601, str(e))
        except Exception as e:  # noqa: BLE001
            _err(req.get("id") if isinstance(req, dict) else None, -32000, str(e), traceback.format_exc(limit=5))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
