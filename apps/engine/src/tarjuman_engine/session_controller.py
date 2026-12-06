from __future__ import annotations

import threading
import time
from typing import Any, Callable

from cicada.core.listen import ListenEngine
from cicada.core.ling import AIKey, LingClient
from cicada.core.local_ai import LocalTranslator, LocalWhisper
from cicada.core.notes import NotesEngine
from cicada.core.settings import AppSettings
from cicada.core.session_store import SessionStore
from cicada.core.translator import Translator
from cicada.core.support import Log


def _use_linux_ai_venv() -> None:
    # Prefer the project AI venv (has transformers/faster-whisper/ctranslate2) when present.
    import os, sys
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../..'))
    cand = os.path.join(root, 'linux', '.venv-ai', 'bin', 'python')
    if os.path.isfile(cand) and not os.environ.get('TARJUMAN_PYTHON'):
        # current process may already be non-venv python; add site-packages from venv
        venv = os.path.join(root, 'linux', '.venv-ai')
        pyver = f"python{sys.version_info.major}.{sys.version_info.minor}"
        site = os.path.join(venv, 'lib', pyver, 'site-packages')
        if os.path.isdir(site) and site not in sys.path:
            sys.path.insert(0, site)
        # also try actual venv python version
        for name in os.listdir(os.path.join(venv,'lib')) if os.path.isdir(os.path.join(venv,'lib')) else []:
            sp = os.path.join(venv,'lib',name,'site-packages')
            if os.path.isdir(sp) and sp not in sys.path:
                sys.path.insert(0, sp)
_use_linux_ai_venv()


class EngineSessionController:
    def __init__(self, store: SessionStore, emit: Callable[[str, dict[str, Any]], None]):
        self.store = store
        self.emit = emit
        self.settings = AppSettings.load()
        self.key = AIKey(service=lambda: self.settings.aiProvider)
        self.ling = LingClient(self.key, config=self.settings.ai_config)
        self.notes = NotesEngine(self.ling, self.store)
        self.translator = Translator(self.ling)
        self.translator.google_off = self.settings.google_off
        self.local_stt = LocalWhisper(model_id=self.settings.localSttModel, device=self.settings.localSttDevice, compute=self.settings.localSttCompute)
        self.local_mt = LocalTranslator(device=self.settings.localTranslationDevice)
        local_ai = type("LocalAI", (), {})()
        local_ai.stt = self.local_stt
        local_ai.mt = self.local_mt
        local_ai.stt_ready = self.local_stt.stt_ready
        local_ai.translation_ready = self.local_mt.available
        local_ai.transcribe = self.local_stt.transcribe
        local_ai.translate = self.local_mt.translate
        self.translator.local = local_ai
        self.translator.local_only = self.settings.aiMode == "local"
        self.translator.cloud_fallback = self.settings.aiMode == "hybrid"
        self.listen = ListenEngine(self.ling, self.translator, self.store, self.notes, self.settings)
        self._lock = threading.RLock()
        self._timer = None
        self._stop_timer = threading.Event()
        self._last_audio_emit = 0.0
        self._line_seen: set[str] = set()
        self._source = None
        self._source_kind = "microphone"
        self.store.on_change(self._on_store_change)
        self.store.on_words(self._on_words)
        self.notes.on_change(self._on_notes_change)

    def _on_notes_change(self):
        sid = self.listen.session_id or self.notes.shown_id
        if sid:
            self.emit("notes.updated", {"meetingId": sid})

    def _on_store_change(self, sid: str):
        s = self.store.get(sid)
        if s:
            self.emit("meeting.state", {"meetingId": sid, "state": s.effective_state})

    def _on_words(self, sid: str):
        s = self.store.get(sid)
        if not s:
            return
        for line in s.lines:
            if line.id in self._line_seen:
                continue
            self._line_seen.add(line.id)
            payload = {
                "id": line.id,
                "meetingId": sid,
                "t": line.t,
                "speaker": line.speaker,
                "src": line.src,
                "dst": line.dst,
                "lang": line.lang,
                "srcLang": line.src_lang,
                "dstLang": line.dst_lang,
            }
            self.emit("transcript.segment", payload)
            if line.dst:
                self.emit("translation.completed", {"meetingId": sid, "segmentId": line.id, "dst": line.dst})

    def active_id(self):
        return self.listen.session_id if self.listen.listening else None

    def status(self):
        return {
            "listening": self.listen.listening,
            "paused": self.listen.paused,
            "meetingId": self.listen.session_id,
            "sourceKind": self._source_kind,
        }

    def _start_timer(self, meeting_id: str):
        self._stop_timer = threading.Event()
        def run():
            while not self._stop_timer.wait(0.25):
                if not self.listen.listening:
                    continue
                payload = {"meetingId": meeting_id, "level": float(self.listen.level), "peak": float(self.listen.peak), "paused": bool(self.listen.paused)}
                now = time.monotonic()
                if now - self._last_audio_emit >= 0.2:
                    self._last_audio_emit = now
                    self.emit("audio.level", payload)
                # duration
                s = self.store.get(meeting_id)
                if s:
                    self.emit("meeting.duration", {"meetingId": meeting_id, "duration": float(s.duration), "state": s.effective_state})
        self._timer = threading.Thread(target=run, name="EngineEvents", daemon=True)
        self._timer.start()

    def _stop_timer_thread(self):
        self._stop_timer.set()
        t = self._timer
        self._timer = None
        if t and t.is_alive():
            t.join(timeout=1)

    def start(self, meeting_id: str, source_kind: str = "microphone", device: str | None = None) -> dict[str, Any]:
        with self._lock:
            if self.listen.listening and self.listen.session_id and self.listen.session_id != meeting_id:
                raise ValueError("another meeting is already active")
            if self.listen.listening and self.listen.session_id == meeting_id:
                return self.store_snapshot(meeting_id)
            s = self.store.get(meeting_id)
            if s is None:
                raise KeyError("meeting not found")
            if s.effective_state in ("completed", "processing"):
                # preserve completed session; caller should create a new meeting
                raise ValueError(f"meeting is already {s.effective_state}")
            source, actual_kind = build_source(source_kind, device)
            self._source = source
            self._source_kind = actual_kind
            # apply session language choices to settings for this run
            try:
                if getattr(s, 'sourceLanguage', None) and s.sourceLanguage not in ('', 'auto'):
                    self.settings.sourceLanguage = s.sourceLanguage
                else:
                    self.settings.sourceLanguage = 'auto'
                if getattr(s, 'targetLanguage', None) and s.targetLanguage not in ('', 'default'):
                    self.settings.target = s.targetLanguage
                # keep translator in sync
                self.translator.google_off = self.settings.google_off
                self.translator.local_only = self.settings.aiMode == 'local'
                self.translator.cloud_fallback = self.settings.aiMode == 'hybrid'
            except Exception:
                pass
            def on_ended(why):
                if why:
                    self.emit("session.error", {"meetingId": meeting_id, "message": f"Audio source ended: {why}"})
                    def _fail():
                        try:
                            if self.listen.listening and self.listen.session_id == meeting_id:
                                # stop capture thread cleanly, then mark interrupted
                                try:
                                    self.listen.stop()
                                except Exception:
                                    pass
                                try:
                                    self._stop_timer_thread()
                                except Exception:
                                    pass
                            s = self.store.get(meeting_id)
                            if s and s.effective_state in ("recording", "paused", "processing"):
                                self.store.set_state(meeting_id, "interrupted")
                                self.emit("meeting.state", {"meetingId": meeting_id, "state": "interrupted"})
                        except Exception as e:
                            self.emit("session.error", {"meetingId": meeting_id, "message": f"Finalize-after-error failed: {e}"})
                    threading.Thread(target=_fail, name="EngineFailFinalize", daemon=True).start()
                    return
                # natural end of source (e.g. file): finalize asynchronously
                def _finalize():
                    try:
                        if self.listen.listening and self.listen.session_id == meeting_id:
                            self.stop(meeting_id)
                    except Exception as e:
                        self.emit("session.error", {"meetingId": meeting_id, "message": f"Auto-finalize failed: {e}"})
                threading.Thread(target=_finalize, name="EngineFinalize", daemon=True).start()
            source.on_ended = on_ended
            # wire recorder to SessionStore-managed path
            try:
                from cicada.app.media import Recorder
            except Exception:
                Recorder = None
            if Recorder is not None:
                def recorder_factory(sid):
                    path = self.store.audio_path(sid)
                    r = Recorder(path)
                    def mark():
                        try: self.store.set_has_audio(sid)
                        except Exception: pass
                    r.on_finished = mark
                    return r
                self.listen.recorder = recorder_factory
            else:
                self.listen.recorder = None
            try:
                self.listen.start(source, actual_kind, mic=(actual_kind in ("microphone","both")), session_id=meeting_id)
            except Exception as e:
                self.emit("provider.error", {"meetingId": meeting_id, "message": f"Failed to start capture: {e}"})
                raise
            self._line_seen = {l.id for l in (self.store.get(meeting_id).lines if self.store.get(meeting_id) else [])}
            self._start_timer(meeting_id)
            self.emit("meeting.state", {"meetingId": meeting_id, "state": "recording"})
            return self.store_snapshot(meeting_id)

    def pause(self, meeting_id: str):
        with self._lock:
            if self.listen.session_id != meeting_id or not self.listen.listening:
                raise ValueError("meeting is not active")
            if self.listen.paused:
                return self.store_snapshot(meeting_id)
            self.listen.pause()
            self.store.set_state(meeting_id, "paused")
            self.emit("meeting.state", {"meetingId": meeting_id, "state": "paused"})
            return self.store_snapshot(meeting_id)

    def resume(self, meeting_id: str):
        with self._lock:
            if self.listen.session_id != meeting_id or not self.listen.listening:
                raise ValueError("meeting is not active")
            if not self.listen.paused:
                return self.store_snapshot(meeting_id)
            self.listen.resume()
            self.store.set_state(meeting_id, "recording")
            self.emit("meeting.state", {"meetingId": meeting_id, "state": "recording"})
            return self.store_snapshot(meeting_id)

    def stop(self, meeting_id: str):
        with self._lock:
            s = self.store.get(meeting_id)
            if s is None:
                raise KeyError("meeting not found")
            # idempotent: if not active, return final snapshot
            if not (self.listen.listening and self.listen.session_id == meeting_id):
                return s
            self.store.set_state(meeting_id, "processing")
            self.emit("meeting.state", {"meetingId": meeting_id, "state": "processing"})
            self.listen.stop()
            self._stop_timer_thread()
            s = self.store.get(meeting_id)
            if s and s.effective_state not in ("completed", "interrupted", "failed"):
                # listen.stop() should have finalized; ensure completed
                try: self.store.set_state(meeting_id, "completed")
                except Exception: pass
                s = self.store.get(meeting_id)
            self.emit("meeting.state", {"meetingId": meeting_id, "state": s.effective_state if s else "completed"})
            self.emit("recording.finalized", {"meetingId": meeting_id, "audioPath": self.store.audio_path(meeting_id)})
            return self.store_snapshot(meeting_id)

    def store_snapshot(self, meeting_id: str):
        return self.store.get(meeting_id)

    def shutdown(self):
        with self._lock:
            try:
                if self.listen.listening:
                    sid = self.listen.session_id
                    if sid:
                        try: self.store.set_state(sid, "interrupted")
                        except Exception: pass
                    self.listen.stop()
            except Exception:
                pass
            self._stop_timer_thread()


def build_source(source_kind: str, device: str | None):
    kind = (source_kind or "microphone").lower()
    if kind == "file":
        if not device:
            raise ValueError("file source requires device=path")
        import os
        if not os.path.isfile(device):
            raise FileNotFoundError(f"audio file not found: {device}")
        from cicada.core.audio import PcmAudioSource
        return PcmAudioSource(device), "file"
    if kind in ("system", "system_audio", "system-audio"):
        from cicada.app.capture import SystemAudio
        return SystemAudio(device or "@DEFAULT_MONITOR@"), "system"
    if kind in ("microphone", "mic", "default"):
        from tarjuman_engine.audio_sources import MicrophoneAudio
        return MicrophoneAudio(device or "@DEFAULT_SOURCE@"), "microphone"
    if kind == "both":
        from cicada.app.capture import SystemAudio
        from tarjuman_engine.audio_sources import MicrophoneAudio, MixedAudio
        mic_dev = "@DEFAULT_SOURCE@"
        sys_dev = "@DEFAULT_MONITOR@"
        if isinstance(device, dict):
            mic_dev = device.get("microphone") or mic_dev
            sys_dev = device.get("system") or sys_dev
        elif isinstance(device, str) and "," in device:
            a,b = device.split(",",1)
            mic_dev = a or mic_dev
            sys_dev = b or sys_dev
        return MixedAudio(SystemAudio(sys_dev), MicrophoneAudio(mic_dev)), "both"
    raise ValueError(f"unsupported source kind: {source_kind}")
