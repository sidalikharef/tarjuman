import os
import tempfile

from cicada.core.support import Paths
from tarjuman_engine.main import Engine


def _engine(tmp_path):
    Paths.home_override = str(tmp_path)
    Paths.log_override = str(tmp_path / "debug.log")
    return Engine()


def test_audio_path_rejects_invalid_ids_and_symlink_escape(tmp_path, monkeypatch):
    e = _engine(tmp_path)
    m = e.meetings_create({"title": "T"})
    sid = m["id"]
    p = e.store.audio_path(sid)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "wb") as f:
        f.write(b"abc")
    e.store.set_has_audio(sid)

    r = e.audio_path({"id": sid})
    assert r["hasAudio"] is True
    assert os.path.realpath(r["path"]) == os.path.realpath(p)

    for bad in ["../x", "..\\x", "/etc/passwd", sid + "/../../etc/passwd", "", ".", "..", "a/b"]:
        try:
            e.audio_path({"id": bad})
            assert False, ("expected failure for", bad)
        except Exception:
            pass

    os.remove(p)
    outside = tmp_path / "outside.m4a"
    outside.write_bytes(b"bad")
    os.symlink(outside, p)
    try:
        e.audio_path({"id": sid})
        assert False, "symlink escape should fail"
    except Exception:
        pass
