from __future__ import annotations

import json
import os
import subprocess
import threading
from dataclasses import dataclass

from .support import Log, normalize


def _venv_python() -> str:
    root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    cand = os.path.join(root, ".venv-ai", "bin", "python")
    if os.path.isfile(cand):
        return cand
    return "python3"


@dataclass
class LocalSttResult:
    lang: str
    text: str
    segments: list[dict]


class LocalWhisper:
    def __init__(self, model_id: str = "small", device: str = "cpu", compute: str = "int8"):
        self.model_id = model_id
        self.device = device
        self.compute = compute
        self._lock = threading.Lock()
        self._ready = None

    @property
    def available(self) -> bool:
        return os.path.isfile(_venv_python())

    def model_path(self) -> str:
        from .model_manager import spec, installed
        m = spec(self.model_id)
        if m and installed(m):
            return m.path
        return self.model_id

    @property
    def stt_ready(self) -> bool:
        if self._ready is not None:
            return self._ready
        from .model_manager import spec, installed
        m = spec(self.model_id)
        self._ready = bool(m and installed(m) and self.available)
        return self._ready

    def refresh(self):
        self._ready = None

    def transcribe(self, wav_path: str, language: str | None = None) -> LocalSttResult | None:
        req = {
            "model": self.model_path(),
            "device": self.device,
            "compute": self.compute,
            "audio": wav_path,
            "language": language,
        }
        env = os.environ.copy()
        root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        env["PYTHONPATH"] = root + (":" + env["PYTHONPATH"] if env.get("PYTHONPATH") else "")
        with self._lock:
            p = subprocess.run([_venv_python(), "-m", "cicada.core.local_ai_worker", "stt", json.dumps(req)],
                               capture_output=True, text=True, env=env, cwd=root)
        if p.returncode != 0:
            Log.d("local stt worker failed: %s" % ((p.stderr or p.stdout or "").strip()[-400:] or p.returncode))
            return None
        try:
            data = json.loads(p.stdout.strip().splitlines()[-1])
        except Exception:
            Log.d("local stt bad json")
            return None
        if not data.get("ok"):
            Log.d("local stt error: %s" % data.get("error"))
            return None
        text = (data.get("text") or "").strip()
        if not text:
            return None
        lang = normalize(data.get("lang") or (language or "en"), language or "en")
        return LocalSttResult(lang=lang, text=text, segments=data.get("segments") or [])

    def close(self):
        self.refresh()


class LocalTranslator:
    def __init__(self, device: str = "cpu"):
        self.device = device
        self._models: dict[str, tuple] = {}
        self._lock = threading.Lock()

    @property
    def available(self) -> bool:
        # Prefer worker venv (has transformers/faster-whisper/ctranslate2).
        if os.path.isfile(_venv_python()):
            return True
        try:
            import ctranslate2, sentencepiece  # noqa: F401
            return True
        except Exception:
            try:
                import transformers, torch  # noqa: F401
                return True
            except Exception:
                return False

    @property
    def translation_ready(self):
        return self.available

    def _pair(self, source: str, target: str) -> list[str]:
        s = (source or "en").split("-")[0].lower()
        t = (target or "en").split("-")[0].lower()
        if s == "zh":
            s = "zh"
        if t == "zh":
            t = "zh"
        if s == t:
            return []
        direct = f"{s}-{t}"
        if self._has_model(direct):
            return [direct]
        if s != "en" and t != "en" and self._has_model(f"{s}-en") and self._has_model(f"en-{t}"):
            return [f"{s}-en", f"en-{t}"]
        return [direct]

    def _has_model(self, pair: str) -> bool:
        from .model_manager import spec, installed
        m = spec(pair)
        return bool(m and installed(m))

    def can_translate(self, source: str, target: str) -> bool:
        pairs = self._pair(source, target)
        return bool(pairs) and all(self._has_model(p) for p in pairs)

    def _is_ct2(self, path: str) -> bool:
        return os.path.isfile(os.path.join(path, "model.bin")) and os.path.isfile(os.path.join(path, "shared_vocabulary.txt"))

    def _load(self, pair: str):
        with self._lock:
            if pair in self._models:
                return self._models[pair]
            from .model_manager import spec, installed
            m = spec(pair)
            if not m or not installed(m):
                raise FileNotFoundError(pair)
            if self._is_ct2(m.path):
                import ctranslate2, sentencepiece
                model = ctranslate2.Translator(m.path, device=self.device)
                sp = sentencepiece.SentencePieceProcessor()
                sp_path = os.path.join(m.path, "source.spm")
                if not os.path.isfile(sp_path):
                    for name in ("sentencepiece.model", "spm.model", "source.model"):
                        if os.path.isfile(os.path.join(m.path, name)):
                            sp_path = os.path.join(m.path, name)
                            break
                sp.load(sp_path)
                tgt = None
                tgt_path = os.path.join(m.path, "target.spm")
                if os.path.isfile(tgt_path):
                    tgt = sentencepiece.SentencePieceProcessor(); tgt.load(tgt_path)
                self._models[pair] = ("ct2", model, sp, tgt)
            else:
                from transformers import MarianMTModel, MarianTokenizer
                tok = MarianTokenizer.from_pretrained(m.path, local_files_only=True)
                model = MarianMTModel.from_pretrained(m.path, local_files_only=True)
                dev = self.device
                if dev == "cuda":
                    try:
                        import torch
                        if not torch.cuda.is_available():
                            dev = "cpu"
                    except Exception:
                        dev = "cpu"
                model = model.to(dev)
                self._models[pair] = ("hf", model, tok, dev)
            return self._models[pair]

    def _translate_worker(self, pair: str, text: str) -> str | None:
        from .model_manager import spec, installed
        m = spec(pair)
        if not m or not installed(m):
            return None
        req = {"model": m.path, "text": text, "device": self.device}
        env = os.environ.copy()
        root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        env["PYTHONPATH"] = root + (":" + env["PYTHONPATH"] if env.get("PYTHONPATH") else "")
        py = _venv_python()
        with self._lock:
            p = subprocess.run([py, "-m", "cicada.core.local_ai_worker", "translate", json.dumps(req)],
                               capture_output=True, text=True, env=env, cwd=root)
        if p.returncode != 0:
            Log.d("local translate worker failed: %s" % ((p.stderr or p.stdout or "").strip()[-400:] or p.returncode))
            return None
        try:
            data = json.loads(p.stdout.strip().splitlines()[-1])
        except Exception:
            Log.d("local translate bad json")
            return None
        if not data.get("ok"):
            Log.d("local translate error: %s" % data.get("error"))
            return None
        out = (data.get("text") or "").strip()
        return out or None

    def translate(self, text: str, source: str, target: str) -> str | None:
        pairs = self._pair(source, target)
        if not pairs:
            s = (source or "en").split("-")[0].lower()
            t = (target or "en").split("-")[0].lower()
            return text if s == t else None
        out = text
        for pair in pairs:
            # Use worker for HF/Marian models or when in-process deps unavailable.
            worker_py = _venv_python()
            from .model_manager import spec
            m = spec(pair)
            use_worker = bool(m and os.path.isfile(worker_py) and not self._is_ct2(m.path))
            if use_worker:
                translated = self._translate_worker(pair, out)
            else:
                try:
                    kind, model, a, b = self._load(pair)
                except Exception:
                    translated = self._translate_worker(pair, out)
                else:
                    if kind == "ct2":
                        sp, tgt = a, b
                        tokens = sp.encode(out, out_type=str)
                        result = model.translate_batch([tokens], beam_size=2, max_decoding_length=256)
                        hypo = result[0].hypotheses[0]
                        translated = (tgt or sp).decode(hypo) if isinstance(hypo, list) else str(hypo).strip()
                    else:
                        tok, dev = a, b
                        batch = tok([out], return_tensors="pt", padding=True, truncation=True, max_length=512)
                        batch = {k: v.to(dev) for k, v in batch.items()}
                        gen = model.generate(**batch, max_new_tokens=256, num_beams=2)
                        translated = tok.batch_decode(gen, skip_special_tokens=True)[0].strip()
            if not translated:
                return None
            out = translated
        return out.strip() or None

    def close(self):
        with self._lock:
            self._models.clear()
