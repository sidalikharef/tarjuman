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


@dataclass
class DownloadState:
    model_id: str
    progress: float = 0.0
    status: str = "idle"
    error: str = ""
    total_bytes: int = 0
    downloaded_bytes: int = 0
    speed_bps: float = 0.0
    cancel: threading.Event = field(default_factory=threading.Event)


def _hf_token() -> str | None:
    path = os.path.join(Paths.config(), "huggingface.token")
    try:
        if os.path.isfile(path):
            with open(path, encoding="utf-8") as f:
                tok = f.read().strip()
            return tok or None
    except Exception:
        return None
    return os.environ.get("HF_TOKEN") or os.environ.get("HUGGING_FACE_HUB_TOKEN")


def save_hf_token(token: str) -> None:
    path = os.path.join(Paths.config(), "huggingface.token")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not token.strip():
        try: os.remove(path)
        except FileNotFoundError: pass
        return
    with open(path, "w") as f:
        f.write(token.strip())
    os.chmod(path, 0o600)


def _dir_size(path: str) -> int:
    total = 0
    for root, _, files in os.walk(path):
        for name in files:
            try: total += os.path.getsize(os.path.join(root, name))
            except Exception: pass
    return total


def model_status(m: "ModelSpec", st: "DownloadState|None" = None) -> str:
    if st and st.status in ("downloading", "converting", "error", "cancelled"):
        return st.status
    return "ready" if _model_ready(m) else "not_installed"


def _model_ready(m: "ModelSpec") -> bool:
    p = m.path
    if not os.path.isdir(p):
        return False
    if m.kind == "stt":
        return os.path.isfile(os.path.join(p, "model.bin")) and os.path.isfile(os.path.join(p, "config.json"))
    has_ct2 = os.path.isfile(os.path.join(p, "model.bin")) and (os.path.isfile(os.path.join(p, "shared_vocabulary.json")) or os.path.isfile(os.path.join(p, "shared_vocabulary.txt")))
    has_marian = (os.path.isfile(os.path.join(p, "pytorch_model.bin")) or os.path.isfile(os.path.join(p, "model.safetensors"))) and os.path.isfile(os.path.join(p, "config.json"))
    has_tok = os.path.isfile(os.path.join(p, "source.spm")) and os.path.isfile(os.path.join(p, "target.spm"))
    return (has_ct2 or has_marian) and has_tok


def installed_models() -> list[str]:
    return [m.id for m in CATALOG if installed(m)]


@dataclass
class DownloadState:
    model_id: str
    progress: float = 0.0
    status: str = "idle"
    error: str = ""
    total_bytes: int = 0
    downloaded_bytes: int = 0
    speed_bps: float = 0.0
    cancel: threading.Event = field(default_factory=threading.Event)


def _hf_token() -> str | None:
    path = os.path.join(Paths.config(), "huggingface.token")
    try:
        if os.path.isfile(path):
            with open(path, encoding="utf-8") as f:
                tok = f.read().strip()
            return tok or None
    except Exception:
        return None
    return os.environ.get("HF_TOKEN") or os.environ.get("HUGGING_FACE_HUB_TOKEN")


def save_hf_token(token: str) -> None:
    path = os.path.join(Paths.config(), "huggingface.token")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not token.strip():
        try: os.remove(path)
        except FileNotFoundError: pass
        return
    with open(path, "w") as f:
        f.write(token.strip())
    os.chmod(path, 0o600)


def _dir_size(path: str) -> int:
    total = 0
    for root, _, files in os.walk(path):
        for name in files:
            try: total += os.path.getsize(os.path.join(root, name))
            except Exception: pass
    return total


def model_status(m: "ModelSpec", st: "DownloadState|None" = None) -> str:
    if st and st.status in ("downloading", "converting", "error", "cancelled"):
        return st.status
    return "ready" if _model_ready(m) else "not_installed"


def _model_ready(m: "ModelSpec") -> bool:
    p = m.path
    if not os.path.isdir(p):
        return False
    if m.kind == "stt":
        return os.path.isfile(os.path.join(p, "model.bin")) and os.path.isfile(os.path.join(p, "config.json"))
    has_ct2 = os.path.isfile(os.path.join(p, "model.bin")) and (os.path.isfile(os.path.join(p, "shared_vocabulary.json")) or os.path.isfile(os.path.join(p, "shared_vocabulary.txt")))
    has_marian = (os.path.isfile(os.path.join(p, "pytorch_model.bin")) or os.path.isfile(os.path.join(p, "model.safetensors"))) and os.path.isfile(os.path.join(p, "config.json"))
    has_tok = os.path.isfile(os.path.join(p, "source.spm")) and os.path.isfile(os.path.join(p, "target.spm"))
    return (has_ct2 or has_marian) and has_tok


def installed(spec: ModelSpec) -> bool:
    return _model_ready(spec)


class ModelManager:
    def __init__(self):
        self._lock = threading.Lock()
        self._jobs: dict[str, DownloadState] = {}
        self.on_change = None

    def state(self, model_id: str) -> DownloadState | None:
        with self._lock:
            return self._jobs.get(model_id)

    def all_states(self) -> dict[str, DownloadState]:
        with self._lock:
            return dict(self._jobs)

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
        with self._lock:
            st = self._jobs.get(model_id)
            if st:
                st.status, st.progress, st.error = "idle", 0.0, ""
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
            self._download(m, st)
            if st.cancel.is_set():
                st.status = "cancelled"
            elif _model_ready(m):
                st.status = "ready"
                st.progress = 1.0
            else:
                st.status, st.error = "error", "download incomplete or incompatible"
        except Exception as e:
            Log.d("model download failed %s: %s" % (model_id, type(e).__name__))
            if not st.cancel.is_set():
                st.status, st.error = "error", str(e)[:400]
        self._notify()

    def _download(self, m: ModelSpec, st: DownloadState) -> None:
        try:
            from huggingface_hub import HfApi, hf_hub_download
        except Exception as e:
            raise RuntimeError("huggingface_hub missing") from e
        token = _hf_token()
        api = HfApi(token=token)
        info = api.model_info(m.repo, files_metadata=True)
        wanted = self._wanted_files(m, info.siblings)
        total = sum(int(getattr(s, "size", 0) or 0) for s in info.siblings if s.rfilename in wanted)
        st.total_bytes = total
        st.downloaded_bytes = _dir_size(m.path)
        for i, name in enumerate(wanted):
            if st.cancel.is_set():
                return
            self._download_file(m, st, name, total)
        # convert opus-mt to CT2 when only pytorch weights were downloaded
        if m.kind == "translate" and not (os.path.isfile(os.path.join(m.path, "model.bin"))):
            self._maybe_convert_ct2(m, st)

    def _wanted_files(self, m: ModelSpec, siblings) -> list[str]:
        names = [s.rfilename for s in siblings]
        if m.kind == "stt":
            want = {"model.bin", "config.json", "tokenizer.json", "vocabulary.json", "vocabulary.txt", "preprocessor_config.json", "README.md"}
            return [n for n in names if n in want]
        # translation: prefer ct2-native if present
        if "model.bin" in names and ("shared_vocabulary.json" in names or "shared_vocabulary.txt" in names):
            base = {"model.bin","config.json","generation_config.json","tokenizer_config.json","vocab.json","source.spm","target.spm","shared_vocabulary.json","shared_vocabulary.txt","sentencepiece.bpe.model","README.md","metadata.json"}
            return [n for n in names if n in base]
        # Marian/PyTorch snapshot: take minimal runtime files
        has_safetensors = "model.safetensors" in names
        has_pytorch = "pytorch_model.bin" in names
        weight = "model.safetensors" if has_safetensors else ("pytorch_model.bin" if has_pytorch else None)
        base = {"config.json","generation_config.json","tokenizer_config.json","vocab.json","source.spm","target.spm","sentencepiece.bpe.model","README.md","metadata.json"}
        if weight: base.add(weight)
        # exclude tf/flax/rust/torch-only duplicates when safetensors chosen? keep rust_model.ot out, tf/flax out
        return [n for n in names if n in base]

    def _download_file(self, m: ModelSpec, st: DownloadState, filename: str, total: int) -> None:
        from huggingface_hub import hf_hub_download
        token = _hf_token()
        backoff = 2
        for attempt in range(6):
            if st.cancel.is_set():
                return
            try:
                t0 = time.time()
                before = _dir_size(m.path)
                hf_hub_download(repo_id=m.repo, filename=filename, local_dir=m.path, token=token)
                now = _dir_size(m.path)
                dt = max(0.2, time.time() - t0)
                st.downloaded_bytes = now
                st.speed_bps = max(0, (now - before) / dt)
                if total > 0:
                    st.progress = min(0.99, now / total)
                self._notify()
                return
            except Exception as e:
                if st.cancel.is_set():
                    return
                if attempt == 5:
                    raise
                Log.d("download retry %s %s %s" % (m.id, filename, attempt))
                time.sleep(backoff)
                backoff = min(60, backoff * 2)

    def _maybe_convert_ct2(self, m: ModelSpec, st: DownloadState) -> None:
        # Convert Marian to CTranslate2 int8 for lighter/faster runtime.
        if not (os.path.isfile(os.path.join(m.path, "pytorch_model.bin")) or os.path.isfile(os.path.join(m.path, "model.safetensors"))):
            return
        try:
            from ctranslate2.converters import TransformersConverter
        except Exception:
            return
        st.status = "converting"
        self._notify()
        out = m.path + ".ct2"
        shutil.rmtree(out, ignore_errors=True)
        converter = TransformersConverter(m.path)
        converter.convert(out, quantization="int8", force=True, low_cpu_mem_usage=True)
        # move converted files into model path
        for name in os.listdir(out):
            shutil.move(os.path.join(out, name), os.path.join(m.path, name))
        shutil.rmtree(out, ignore_errors=True)
