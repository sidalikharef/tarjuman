from __future__ import annotations

import json
import os
import subprocess
import tempfile
import wave
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Meeting, MeetingNote, ProcessingJob, Recording, TranscriptSegment, Translation
from .settings import settings


LANGUAGES = [
    {"code": "auto", "name": "Auto detect"},
    {"code": "en", "name": "English"},
    {"code": "ar", "name": "Arabic"},
    {"code": "fr", "name": "French"},
    {"code": "it", "name": "Italian"},
    {"code": "zh", "name": "Chinese"},
    {"code": "ar-dz", "name": "Algerian Darija (experimental)"},
]


def _repo_root() -> Path:
    return Path(__file__).resolve().parents[4]


def _engine_python() -> str:
    venv = _repo_root() / "linux" / ".venv-ai" / "bin" / "python"
    if venv.is_file():
        return str(venv)
    return "python3"


def list_models() -> list[dict[str, Any]]:
    try:
        env = os.environ.copy()
        env["PYTHONPATH"] = str(_repo_root() / "linux") + (":" + env["PYTHONPATH"] if env.get("PYTHONPATH") else "")
        code = (
            "from cicada.core.model_manager import CATALOG, installed\n"
            "import json\n"
            "out=[]\n"
            "for m in CATALOG:\n"
            "    try: ins=bool(installed(m))\n"
            "    except Exception: ins=False\n"
            "    out.append({'id':m.id,'kind':m.kind,'installed':ins,'languages':getattr(m,'languages',[])})\n"
            "print(json.dumps(out))\n"
        )
        p = subprocess.run([_engine_python(), "-c", code], capture_output=True, text=True, env=env, cwd=str(_repo_root()))
        if p.returncode == 0 and p.stdout.strip():
            return json.loads(p.stdout.strip().splitlines()[-1])
    except Exception:
        pass
    return [
        {"id": "small", "kind": "stt", "installed": False, "languages": ["en", "ar", "fr", "it", "zh"]},
        {"id": "ar-en", "kind": "translate", "installed": False, "languages": ["ar", "en"]},
    ]


def local_translate(text: str, source_language: str, target_language: str) -> dict[str, Any]:
    env = os.environ.copy()
    env["PYTHONPATH"] = str(_repo_root() / "linux") + (":" + env["PYTHONPATH"] if env.get("PYTHONPATH") else "")
    src = "" if source_language == "auto" else source_language
    payload = json.dumps({"text": text, "source": src, "target": target_language})
    code = (
        "import json,sys\n"
        "from cicada.core.local_ai import LocalTranslator\n"
        f"req=json.loads({payload!r})\n"
        "mt=LocalTranslator()\n"
        "out=mt.translate(req['text'], req['source'] or 'en', req['target'])\n"
        "print(json.dumps({'ok': bool(out), 'text': out or '', 'provider': 'local'}))\n"
    )
    p = subprocess.run([_engine_python(), "-c", code], capture_output=True, text=True, env=env, cwd=str(_repo_root()))
    if p.returncode != 0:
        return {"ok": False, "text": "", "provider": "local", "error": (p.stderr or p.stdout).strip()[-500:]}
    try:
        return json.loads(p.stdout.strip().splitlines()[-1])
    except Exception:
        return {"ok": False, "text": "", "provider": "local", "error": "invalid translator output"}


def local_transcribe(audio_path: str, language: str | None = None) -> dict[str, Any]:
    env = os.environ.copy()
    env["PYTHONPATH"] = str(_repo_root() / "linux") + (":" + env["PYTHONPATH"] if env.get("PYTHONPATH") else "")
    req = {"audio": audio_path, "language": None if language in (None, "", "auto") else language}
    code = (
        "import json\n"
        "from cicada.core.local_ai import LocalWhisper\n"
        "from cicada.core.model_manager import CATALOG, installed\n"
        f"req=json.loads({json.dumps(req)!r})\n"
        "model='small'\n"
        "for m in CATALOG:\n"
        "    if getattr(m,'kind','')=='stt' and installed(m):\n"
        "        model=m.id; break\n"
        "stt=LocalWhisper(model_id=model)\n"
        "r=stt.transcribe(req['audio'], language=req['language'])\n"
        "if r is None:\n"
        "    print(json.dumps({'ok': False, 'error': 'transcription unavailable'}))\n"
        "else:\n"
        "    print(json.dumps({'ok': True, 'text': r.text, 'language': r.lang, 'segments': r.segments, 'model': model}))\n"
    )
    p = subprocess.run([_engine_python(), "-c", code], capture_output=True, text=True, env=env, cwd=str(_repo_root()))
    if p.returncode != 0:
        return {"ok": False, "error": (p.stderr or p.stdout).strip()[-500:]}
    try:
        return json.loads(p.stdout.strip().splitlines()[-1])
    except Exception:
        return {"ok": False, "error": "invalid transcription output"}


def summarize_text(text: str) -> dict[str, Any]:
    lines = [ln.strip() for ln in text.replace("\r", "\n").split("\n") if ln.strip()]
    if not lines:
        return {"summary": "No content available yet.", "action_items": []}
    joined = " ".join(lines)
    summary = joined[:500] + ("..." if len(joined) > 500 else "")
    actions = []
    for ln in lines:
        low = ln.lower()
        if any(k in low for k in ["action", "todo", "next", "follow up", "need to", "must"]):
            actions.append(ln[:200])
    return {"summary": summary, "action_items": actions[:8]}


def make_job(db: Session, workspace_id: str, kind: str, meeting_id: str | None, payload: dict[str, Any]) -> ProcessingJob:
    job = ProcessingJob(workspace_id=workspace_id, meeting_id=meeting_id, kind=kind, status="completed", input=payload, output={})
    db.add(job)
    db.commit()
    db.refresh(job)
    return job
