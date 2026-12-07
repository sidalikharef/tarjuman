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
from cicada.core.support import Log  # noqa: E402
from tarjuman_engine.session_controller import EngineSessionController  # noqa: E402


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
        "deleted": bool(getattr(s, 'deletedAt', None) is not None),
        "hasAudio": bool(s.hasAudio),
        "audioPath": None,
        "duration": s.duration,
        "lineCount": len(s.lines or []),
        "updatedAt": (s.updatedAt.isoformat() if getattr(s, "updatedAt", None) else s.startedAt.isoformat()),
    }


class Engine:
    def __init__(self) -> None:
        self.store = SessionStore()
        self.controller = EngineSessionController(self.store, _event)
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
            "providers": self.providers_status(),
            "models": self.models_list(),
            "audio": self.audio_devices(),
            "session": self.controller.status(),
        }

    def audio_devices(self) -> dict[str, Any]:
        mics = []
        system = []
        try:
            from cicada.app.capture import default_source, sources_text
            import re
            default = default_source()
            text = sources_text()
            blocks = re.split(r"\nSource #", "\n" + text)
            for b in blocks:
                if not b.strip():
                    continue
                name_m = re.search(r"\n\tName: (.+)", b)
                desc_m = re.search(r"\n\tDescription: (.+)", b)
                if not name_m:
                    continue
                name = name_m.group(1).strip()
                desc = (desc_m.group(1).strip() if desc_m else name)
                if name.endswith('.monitor'):
                    system.append({"id": name, "name": f"System audio ({desc})", "isDefault": False})
                else:
                    mics.append({"id": name, "name": desc, "isDefault": bool(default and name == default)})
            try:
                import subprocess, os
                sinks = subprocess.run(["pactl", "list", "sinks"], env={**os.environ, "LC_ALL":"C"}, capture_output=True, text=True, timeout=3).stdout
                for b in re.split(r"\nSink #", "\n" + sinks):
                    name_m = re.search(r"\n\tName: (.+)", b)
                    desc_m = re.search(r"\n\tDescription: (.+)", b)
                    if not name_m:
                        continue
                    name = name_m.group(1).strip()
                    desc = (desc_m.group(1).strip() if desc_m else name)
                    mon = f"{name}.monitor"
                    if not any(x['id']==mon for x in system):
                        system.append({"id": mon, "name": f"System audio ({desc})", "isDefault": False})
            except Exception:
                pass
        except Exception as e:
            Log.d(f"audio_devices failed: {e}")
        if not mics:
            mics = [{"id":"@DEFAULT_SOURCE@","name":"System default microphone","isDefault":True}]
        if not system:
            system = [{"id":"@DEFAULT_MONITOR@","name":"System monitor (default)","isDefault":True}]
        return {"microphones": mics, "systemAudio": system}

    def settings_get(self) -> dict[str, Any]:
        return dict(self.settings)

    def settings_update(self, params: dict[str, Any]) -> dict[str, Any]:
        for k in list(self.settings.keys()):
            if k in params:
                self.settings[k] = params[k]
        return self.settings_get()

    def providers_status(self) -> list[dict[str, Any]]:
        providers = []
        try:
            stt = getattr(self.controller, "local_stt", None)
            ready = bool(getattr(stt, "stt_ready", False))
            err = getattr(stt, "stt_error", None)
            providers.append({
                "id": "local-whisper",
                "name": "Local Whisper",
                "kind": "local",
                "configured": True,
                "available": ready,
                "note": (f"Ready ({getattr(stt,'model_id', 'whisper')})" if ready else (str(err) if err else "Not initialized")),
            })
        except Exception as e:
            providers.append({"id":"local-whisper","name":"Local Whisper","kind":"local","configured":False,"available":False,"note":str(e)})
        try:
            mt = getattr(self.controller, "local_mt", None)
            ready = bool(getattr(mt, "available", False))
            err = getattr(mt, "error", None)
            providers.append({
                "id": "local-translation",
                "name": "Local Translation",
                "kind": "local",
                "configured": True,
                "available": ready,
                "note": ("Ready (NLLB)" if ready else (str(err) if err else "Unavailable")),
            })
        except Exception as e:
            providers.append({"id":"local-translation","name":"Local Translation","kind":"local","configured":False,"available":False,"note":str(e)})
        try:
            key = self.controller.key
            configured = bool(key and key.has())
            providers.append({
                "id": "ling",
                "name": "Ling Cloud",
                "kind": "cloud",
                "configured": configured,
                "available": configured,
                "note": ("API key configured" if configured else "No API key configured"),
            })
        except Exception:
            providers.append({"id":"ling","name":"Ling Cloud","kind":"cloud","configured":False,"available":False,"note":"Unavailable"})
        return providers

    def models_list(self) -> list[dict[str, Any]]:
        try:
            from cicada.core import model_manager as mm
            out = []
            for m in mm.CATALOG:
                installed = False
                try:
                    installed = bool(mm.installed(m))
                except Exception:
                    installed = False
                out.append({
                    "id": m.id,
                    "kind": m.kind,
                    "name": getattr(m, "name", m.id),
                    "installed": installed,
                    "size": getattr(m, "size", ""),
                    "languages": list(getattr(m, "languages", []) or []),
                    "status": "ready" if installed else "not_installed",
                })
            return out
        except Exception:
            return [
                {"id":"whisper-base","kind":"stt","name":"Whisper Base","installed":False,"size":"142 MB","languages":["en","ar","fr","it","zh"],"status":"unknown"},
            ]

    def audio_status(self) -> dict[str, Any]:
        st = self.controller.status()
        return {"ready": True, "capture": "active" if st.get("listening") else "idle", **st}

    def notes_generate(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str((params or {}).get("meetingId") or (params or {}).get("id") or "")
        if not sid:
            raise ValueError("meetingId is required")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        try:
            self.controller.notes.generate(sid)
            return {"ok": True, "started": True}
        except Exception as e:
            Log.d(f"notes_generate fallback: {e}")
        lines = [l.src for l in (s.lines or []) if getattr(l, "src", "")]
        summary = " ".join(lines[:6]).strip()
        if not summary:
            summary = "No transcript available yet."
        self.store.update_notes(sid, title=s.title or None, summary=summary)
        _event("notes.updated", {"meetingId": sid})
        notes = self.store.get(sid).notes
        return {"ok": True, "summary": notes.summary if notes else summary}

    def notes_update(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str((params or {}).get("meetingId") or (params or {}).get("id") or "")
        if not sid:
            raise ValueError("meetingId is required")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        md = str((params or {}).get("md") or "")
        summary = str((params or {}).get("summary") or "").strip()
        title = (params or {}).get("title")
        self.store.update_notes(sid, title=title, summary=summary or (s.notes.summary if s.notes else ""), md=md)
        _event("notes.updated", {"meetingId": sid})
        return {"ok": True}

    def audio_path(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str((params or {}).get("meetingId") or (params or {}).get("id") or "").strip()
        if not sid or "/" in sid or "\\" in sid or ".." in sid:
            raise ValueError("invalid meeting id")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        path = self.store.audio_path(sid)
        root = os.path.realpath(self.store._folder(sid))
        real = os.path.realpath(path)
        allowed = {os.path.realpath(os.path.join(root, "system.m4a")), os.path.realpath(os.path.join(root, "system.aac"))}
        if real not in allowed:
            raise ValueError("invalid audio path")
        if os.path.islink(path) or (os.path.exists(root) and os.path.islink(root)):
            raise ValueError("invalid audio path")
        exists = os.path.exists(real) and os.path.isfile(real)
        return {"meetingId": sid, "path": real if exists else path, "hasAudio": bool(getattr(s, "hasAudio", False) and exists)}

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
        data["audioPath"] = self.store.audio_path(s.id) if getattr(s, 'hasAudio', False) else None
        data["lines"] = [
            {
                "id": l.id,
                "t": l.t,
                "speaker": l.speaker,
                "src": l.src,
                "dst": l.dst,
                "lang": getattr(l, 'lang', getattr(l, 'srcLang', '')),
                "srcLang": getattr(l, 'srcLang', ''),
                "dstLang": getattr(l, 'dstLang', ''),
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
        for key in ["sourceLanguage","targetLanguage","summaryLanguage","folder","tags","favorite","description"]:
            if key in params:
                meta[key] = params[key]
        if meta:
            try:
                if hasattr(self.store, "update_meta"):
                    self.store.update_meta(s.id, **meta)
                else:
                    if "sourceLanguage" in meta or "targetLanguage" in meta or "summaryLanguage" in meta:
                        self.store.set_languages(s.id, source=meta.get("sourceLanguage"), target=meta.get("targetLanguage"), summary=meta.get("summaryLanguage"))
                    if "description" in meta: self.store.set_description(s.id, meta["description"])
                    if "folder" in meta: self.store.set_folder(s.id, meta["folder"])
                    if "tags" in meta: self.store.set_tags(s.id, meta["tags"])
                    if "favorite" in meta and bool(meta["favorite"]) != bool(getattr(self.store.get(s.id), 'favorite', False)):
                        self.store.toggle_favorite(s.id)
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
        if meta:
            try:
                if hasattr(self.store, "update_meta"):
                    self.store.update_meta(sid, **meta)
                else:
                    if "sourceLanguage" in meta or "targetLanguage" in meta or "summaryLanguage" in meta:
                        self.store.set_languages(sid, source=meta.get("sourceLanguage"), target=meta.get("targetLanguage"), summary=meta.get("summaryLanguage"))
                    if "description" in meta: self.store.set_description(sid, meta["description"])
                    if "folder" in meta: self.store.set_folder(sid, meta["folder"])
                    if "tags" in meta: self.store.set_tags(sid, meta["tags"])
                    if "favorite" in meta:
                        cur = self.store.get(sid)
                        if cur and bool(meta["favorite"]) != bool(getattr(cur, 'favorite', False)):
                            self.store.toggle_favorite(sid)
            except Exception:
                s = self.store.get(sid)
                if s:
                    for k,v in meta.items(): setattr(s, k, v)
                    try: self.store._mark_dirty(sid); self.store.flush()
                    except Exception: pass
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

    def _active_recording(self):
        for s in self.store.all(include_deleted=False):
            if getattr(s, "effective_state", None) in ("recording", "paused"):
                return s
        return None

    def meetings_start(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        if not sid:
            raise ValueError("id is required")
        source_kind = str(params.get("sourceKind") or params.get("source") or "microphone")
        device = params.get("device")
        try:
            s = self.controller.start(sid, source_kind=source_kind, device=device)
        except Exception as e:
            try:
                sess = self.store.get(sid)
                if sess and getattr(sess, "effective_state", None) in ("recording", "paused", "processing"):
                    self.store.set_state(sid, "interrupted")
            except Exception:
                pass
            raise
        if s is None:
            raise KeyError("meeting not found")
        snap = _meeting_dict(s)
        if snap.get("state") not in ("recording", "paused"):
            raise RuntimeError("recording did not start")
        return snap

    def meetings_pause(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.controller.pause(sid)
        if s is None:
            raise KeyError("meeting not found")
        return _meeting_dict(s)

    def meetings_resume(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.controller.resume(sid)
        if s is None:
            raise KeyError("meeting not found")
        return _meeting_dict(s)
        return _meeting_dict(s) if s else {"id": sid, "state": "recording"}

    def meetings_stop(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.controller.stop(sid)
        if s is None:
            raise KeyError("meeting not found")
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

    def meetings_delete(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.store.get(sid)
        if s is None:
            raise KeyError("meeting not found")
        active = self.controller.active_id()
        if active == sid:
            raise ValueError("cannot delete an active meeting")
        if getattr(s, 'effective_state', None) in ('recording','paused','processing'):
            raise ValueError("cannot delete an active meeting")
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

    def meetings_duplicate(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("id") or "")
        s = self.store.duplicate(sid)
        if s is None:
            raise KeyError("meeting not found")
        return _meeting_dict(s)

    def transcript_update(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("meetingId") or params.get("id") or "")
        line_id = str(params.get("lineId") or "")
        if not sid or not line_id:
            raise ValueError("meetingId and lineId are required")
        self.store.update_line(sid, line_id, src=params.get("src"), dst=params.get("dst", ...), speaker=params.get("speaker"))
        _event("transcript.updated", {"meetingId": sid, "lineId": line_id})
        return {"ok": True}

    def transcript_delete(self, params: dict[str, Any]) -> dict[str, Any]:
        sid = str(params.get("meetingId") or params.get("id") or "")
        line_id = str(params.get("lineId") or "")
        if not sid or not line_id:
            raise ValueError("meetingId and lineId are required")
        self.store.delete_line(sid, line_id)
        _event("transcript.updated", {"meetingId": sid, "lineId": line_id, "deleted": True})
        return {"ok": True}


    def handle(self, method: str, params: dict[str, Any] | None) -> Any:
        params = params or {}
        handlers = {
            "engine.health": lambda p: self.health(),
            "engine.info": lambda p: self.health(),
            "settings.get": lambda p: self.settings_get(),
            "settings.update": lambda p: self.settings_update(p),
            "providers.status": lambda p: self.providers_status(),
            "models.list": lambda p: self.models_list(),
            "models.download": lambda p: {"ok": False, "error": "Model download is not wired to the desktop controller in this build."},
            "models.cancel": lambda p: {"ok": False, "error": "No active model download."},
            "models.remove": lambda p: {"ok": False, "error": "Model removal is not wired in this build."},
            "audio.devices": lambda p: self.audio_devices(),
            "audio.status": lambda p: self.audio_status(),
            "notes.generate": lambda p: self.notes_generate(p),
            "notes.update": lambda p: self.notes_update(p),
            "audio.path": lambda p: self.audio_path(p),
            "meetings.list": lambda p: self.meetings_list(p),
            "meetings.get": lambda p: self.meetings_get(p),
            "meetings.create": lambda p: self.meetings_create(p),
            "meetings.update": lambda p: self.meetings_update(p),
            "meetings.duplicate": lambda p: self.meetings_duplicate(p),
            "meetings.set_state": lambda p: self.meetings_set_state(p),
            "meetings.start": lambda p: self.meetings_start(p),
            "meetings.pause": lambda p: self.meetings_pause(p),
            "meetings.resume": lambda p: self.meetings_resume(p),
            "meetings.stop": lambda p: self.meetings_stop(p),
            "meetings.trash": lambda p: self.meetings_trash(p),
            "meetings.restore": lambda p: self.meetings_restore(p),
            "meetings.delete": lambda p: self.meetings_delete(p),
            "meetings.export": lambda p: self.meetings_export(p),
            "transcript.update": lambda p: self.transcript_update(p),
            "transcript.delete": lambda p: self.transcript_delete(p),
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
