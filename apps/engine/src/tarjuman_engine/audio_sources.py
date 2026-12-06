from __future__ import annotations

import signal
import subprocess
import threading
from array import array

from cicada.core.audio import AudioSource
from cicada.core.support import Log


class MicrophoneAudio(AudioSource):
    def __init__(self, device: str = "@DEFAULT_SOURCE@"):
        self.device = device
        self.process: subprocess.Popen | None = None
        self.thread: threading.Thread | None = None
        self.on_samples = None
        self.on_ended = None
        self._stopped = False

    def start(self) -> None:
        if self.process is not None:
            return
        cmd = [
            "parec",
            "--rate=16000",
            "--format=s16le",
            "--channels=1",
            "--latency-msec=100",
            "-d",
            self.device,
            "--raw",
        ]
        try:
            self.process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        except Exception as e:
            Log.d(f"MicrophoneAudio: failed to start parec: {e}")
            if self.on_ended:
                self.on_ended(str(e))
            raise
        Log.d(f"MicrophoneAudio: started {self.device} pid={self.process.pid}")

        def run():
            proc = self.process
            assert proc is not None and proc.stdout is not None
            try:
                while not self._stopped:
                    chunk = proc.stdout.read(6400)  # 200ms @ 16kHz s16le mono
                    if not chunk:
                        break
                    if self.on_samples:
                        samples = array("h")
                        samples.frombytes(chunk[: (len(chunk) // 2) * 2])
                        self.on_samples(samples)
            except Exception as e:
                if not self._stopped:
                    Log.d(f"MicrophoneAudio: read error {e}")
            code = None
            try:
                code = proc.poll()
            except Exception:
                pass
            err = ""
            if code not in (None, 0) and not self._stopped:
                try:
                    err = (proc.stderr.read() or b"").decode(errors="ignore").strip() if proc.stderr else ""
                except Exception:
                    err = ""
            Log.d(f"MicrophoneAudio: ended device={self.device} code={code} err={err[:200]}")
            if self.on_ended and not self._stopped:
                self.on_ended(err or (f"exit {code}" if code not in (None, 0) else None))

        self.thread = threading.Thread(target=run, name="MicrophoneAudio", daemon=True)
        self.thread.start()

    def stop(self) -> None:
        self._stopped = True
        proc = self.process
        self.process = None
        if proc is None:
            return
        try:
            proc.send_signal(signal.SIGINT)
        except Exception:
            pass
        try:
            proc.wait(timeout=2)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass
        t = self.thread
        self.thread = None
        if t and t.is_alive():
            t.join(timeout=1)


class MixedAudio(AudioSource):
    def __init__(self, primary: AudioSource, secondary: AudioSource):
        self.primary = primary
        self.secondary = secondary
        self.on_samples = None
        self.on_ended = None
        self._lock = threading.Lock()
        self._buf = array("h")
        self._target = 3200  # 200ms
        self._running = False

    def start(self) -> None:
        self._running = True

        def handle(samples):
            if not self._running:
                return
            # samples is array('h') or similar
            if not isinstance(samples, array):
                a = array("h")
                a.frombytes(bytes(samples))
                samples = a
            with self._lock:
                if len(self._buf) == 0:
                    mixed = array("h", samples)
                else:
                    n = min(len(self._buf), len(samples))
                    mixed = array("h", [0]) * 0
                    # mix overlapping region
                    for i in range(n):
                        v = int(self._buf[i]) + int(samples[i])
                        if v > 32767: v = 32767
                        if v < -32768: v = -32768
                        mixed.append(v)
                    if len(samples) > n:
                        mixed.extend(samples[n:])
                    elif len(self._buf) > n:
                        mixed.extend(self._buf[n:])
                    self._buf = array("h")
                off = 0
                while off + self._target <= len(mixed):
                    chunk = mixed[off:off + self._target]
                    off += self._target
                    if self.on_samples:
                        self.on_samples(chunk)
                if off < len(mixed):
                    self._buf = mixed[off:]

        def primary_ended(reason):
            if self.on_ended:
                self.on_ended(reason)

        def secondary_ended(reason):
            Log.d(f"MixedAudio secondary ended: {reason}")

        self.primary.on_samples = handle
        self.secondary.on_samples = handle
        self.primary.on_ended = primary_ended
        self.secondary.on_ended = secondary_ended
        self.primary.start()
        try:
            self.secondary.start()
        except Exception as e:
            Log.d(f"MixedAudio secondary failed to start: {e}")

    def stop(self) -> None:
        self._running = False
        for s in (self.primary, self.secondary):
            try:
                s.stop()
            except Exception:
                pass
