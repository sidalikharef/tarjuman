from __future__ import annotations

import json
import os
import sys
import traceback
from typing import Any

# Reuse existing engine core without moving Linux GTK app.
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(os.path.join(HERE, ".."))
ROOT = os.path.abspath(os.path.join(HERE, "../../../.."))
LINUX = os.path.join(ROOT, "linux")
for p in (SRC, LINUX):
    if p not in sys.path:
        sys.path.insert(0, p)

from cicada.core.session_store import SessionStore  # noqa: E402
from cicada.core.models import now, SESSION_DRAFT  # noqa: E402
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
    }


class Engine:
    def __init__(self) -> None:
        self.store = SessionStore()

    def health(self) -> dict[str, Any]:
        return {
            "ok": True,
            "version": __version__,
            "python": sys.version.split()[0],
            "providers": [],
            "models": [],
        }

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
        self.store.set_state(s.id, SESSION_DRAFT)
        s = self.store.get(s.id) or s
        _event("meeting.state", {"meetingId": s.id, "state": s.effective_state})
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
        if method == "engine.health":
            return self.health()
        if method == "meetings.list":
            return self.meetings_list(params)
        if method == "meetings.get":
            return self.meetings_get(params)
        if method == "meetings.create":
            return self.meetings_create(params)
        if method == "meetings.set_state":
            return self.meetings_set_state(params)
        if method == "meetings.trash":
            return self.meetings_trash(params)
        if method == "meetings.restore":
            return self.meetings_restore(params)
        if method == "meetings.export":
            return self.meetings_export(params)
        raise KeyError(f"unknown method: {method}")


def main() -> int:
    engine = Engine()
    _event("engine.ready", engine.health())
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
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
            _err(req.get("id") if isinstance(locals().get('req'), dict) else None, -32601, str(e))
        except Exception as e:  # noqa: BLE001
            _err(req.get("id") if isinstance(locals().get('req'), dict) else None, -32000, str(e), traceback.format_exc(limit=5))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
