from __future__ import annotations

import hashlib
import json
import os
import shutil
import threading
import time
import urllib.request
from dataclasses import dataclass, field

from .support import Log, Paths


def models_root() -> str:
    base = os.environ.get("XDG_DATA_HOME") or os.path.expanduser("~/.local/share")
    return os.path.join(base, "tarjuman", "models")


@dataclass
class ModelSpec:
    id: str
    kind: str
    name: str
    size: str
    languages: tuple[str, ...]
    repo: str = ""
    files: tuple[str, ...] = ()
    license: str = ""
    notes: str = ""

    @property
    def path(self) -> str:
        return os.path.join(models_root(), self.kind, self.id.replace("/", "__"))


WHISPER_MODELS = [
    ModelSpec("small", "stt", "Whisper small (multilingual)", "~460 MB", ("ar", "en", "fr", "it", "zh", "many"), "Systran/faster-whisper-small", license="MIT"),
    ModelSpec("base", "stt", "Whisper base (multilingual)", "~140 MB", ("ar", "en", "fr", "it", "zh", "many"), "Systran/faster-whisper-base", license="MIT"),
    ModelSpec("medium", "stt", "Whisper medium (multilingual)", "~1.5 GB", ("ar", "en", "fr", "it", "zh", "many"), "Systran/faster-whisper-medium", license="MIT"),
]

OPUS_MT = [
    ModelSpec("ar-en", "translate", "Arabic → English (OPUS-MT)", "~300 MB", ("ar", "en"), "Helsinki-NLP/opus-mt-ar-en", license="CC-BY-4.0"),
    ModelSpec("en-ar", "translate", "English → Arabic (OPUS-MT)", "~300 MB", ("en", "ar"), "Helsinki-NLP/opus-mt-en-ar", license="CC-BY-4.0"),
    ModelSpec("fr-en", "translate", "French → English (OPUS-MT)", "~300 MB", ("fr", "en"), "Helsinki-NLP/opus-mt-fr-en", license="CC-BY-4.0"),
    ModelSpec("en-fr", "translate", "English → French (OPUS-MT)", "~300 MB", ("en", "fr"), "Helsinki-NLP/opus-mt-en-fr", license="CC-BY-4.0"),
    ModelSpec("it-en", "translate", "Italian → English (OPUS-MT)", "~300 MB", ("it", "en"), "Helsinki-NLP/opus-mt-it-en", license="CC-BY-4.0"),
    ModelSpec("en-it", "translate", "English → Italian (OPUS-MT)", "~300 MB", ("en", "it"), "Helsinki-NLP/opus-mt-en-it", license="CC-BY-4.0"),
    ModelSpec("zh-en", "translate", "Chinese → English (OPUS-MT)", "~300 MB", ("zh", "en"), "Helsinki-NLP/opus-mt-zh-en", license="CC-BY-4.0"),
    ModelSpec("en-zh", "translate", "English → Chinese (OPUS-MT)", "~300 MB", ("en", "zh"), "Helsinki-NLP/opus-mt-en-zh", license="CC-BY-4.0"),
]

CATALOG = WHISPER_MODELS + OPUS_MT


def spec(model_id: str) -> ModelSpec | None:
    return next((m for m in CATALOG if m.id == model_id), None)


def installed(spec: ModelSpec) -> bool:
    p = spec.path
    return os.path.isdir(p) and bool(os.listdir(p))


def installed_models() -> list[str]:
    return [m.id for m in CATALOG if installed(m)]


@dataclass
class DownloadState:
    model_id: str
    progress: float = 0.0
    status: str = "idle"
    error: str = ""
    cancel: threading.Event = field(default_factory=threading.Event)


class ModelManager:
    def __init__(self):
        self._lock = threading.Lock()
        self._jobs: dict[str, DownloadState] = {}
        self.on_change = None

    def state(self, model_id: str) -> DownloadState | None:
        with self._lock:
            return self._jobs.get(model_id)

    def download(self, model_id: str) -> DownloadState:
        with self._lock:
            st = self._jobs.get(model_id)
            if st and st.status == "downloading":
                return st
            st = DownloadState(model_id=model_id, status="downloading")
            self._jobs[model_id] = st
        t = threading.Thread(target=self._run, args=(model_id, st), name="ModelDownload", daemon=True)
        t.start()
        return st

    def cancel(self, model_id: str) -> None:
        with self._lock:
            st = self._jobs.get(model_id)
        if st:
            st.cancel.set()

    def remove(self, model_id: str) -> None:
        m = spec(model_id)
        if not m:
            return
        shutil.rmtree(m.path, ignore_errors=True)
        self._notify()

    def _notify(self):
        if self.on_change:
            try:
                self.on_change()
            except Exception:
                pass

    def _run(self, model_id: str, st: DownloadState) -> None:
        m = spec(model_id)
        if not m:
            st.status, st.error = "error", "unknown model"
            self._notify(); return
        try:
            os.makedirs(m.path, exist_ok=True)
            if m.kind == "stt":
                self._download_whisper(m, st)
            else:
                self._download_hf_snapshot(m, st)
            if st.cancel.is_set():
                st.status = "cancelled"
            else:
                st.status = "ready"
                st.progress = 1.0
        except Exception as e:
            Log.d("model download failed %s: %s" % (model_id, type(e).__name__))
            if not st.cancel.is_set():
                st.status, st.error = "error", str(e)
        self._notify()

    def _download_whisper(self, m: ModelSpec, st: DownloadState) -> None:
        try:
            from huggingface_hub import snapshot_download
        except Exception as e:
            raise RuntimeError("huggingface_hub missing") from e
        snapshot_download(repo_id=m.repo, local_dir=m.path, local_dir_use_symlinks=False)

    def _download_hf_snapshot(self, m: ModelSpec, st: DownloadState) -> None:
        try:
            from huggingface_hub import snapshot_download
        except Exception as e:
            raise RuntimeError("huggingface_hub missing") from e
        snapshot_download(repo_id=m.repo, local_dir=m.path, local_dir_use_symlinks=False)
