from __future__ import annotations

import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
ENGINE = ROOT / "apps/engine/src/tarjuman_engine/main.py"


def rpc(proc: subprocess.Popen, req_id: int, method: str, params=None):
    msg = {"jsonrpc": "2.0", "id": req_id, "method": method, "params": params or {}}
    assert proc.stdin is not None
    proc.stdin.write(json.dumps(msg) + "\n")
    proc.stdin.flush()
    assert proc.stdout is not None
    # Read lines until we get response for this id (skip events)
    while True:
        line = proc.stdout.readline()
        if not line:
            raise RuntimeError("engine exited unexpectedly")
        obj = json.loads(line)
        if obj.get("id") == req_id:
            return obj
        # event; ignore


class EngineContractTests(unittest.TestCase):
    def test_health_and_meeting_crud(self):
        with tempfile.TemporaryDirectory() as home:
            env = os.environ.copy()
            env["CICADA_HOME"] = home
            proc = subprocess.Popen(
                [sys.executable, str(ENGINE)],
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                env=env,
            )
            try:
                # read ready event
                assert proc.stdout is not None
                ready = json.loads(proc.stdout.readline())
                self.assertEqual("engine.ready", ready.get("type"))
                self.assertTrue(ready["payload"]["ok"])

                health = rpc(proc, 1, "engine.health")
                self.assertTrue(health["result"]["ok"])

                created = rpc(proc, 2, "meetings.create", {"title": "Test meeting", "description": "desc"})
                meeting = created["result"]
                self.assertEqual("Test meeting", meeting["title"])
                self.assertEqual("draft", meeting["state"])

                listed = rpc(proc, 3, "meetings.list")
                self.assertEqual(1, len(listed["result"]))
                self.assertEqual(meeting["id"], listed["result"][0]["id"])

                got = rpc(proc, 4, "meetings.get", {"id": meeting["id"]})
                self.assertEqual(meeting["id"], got["result"]["id"])
                self.assertEqual([], got["result"]["lines"])

                trashed = rpc(proc, 5, "meetings.trash", {"id": meeting["id"]})
                self.assertTrue(trashed["result"]["ok"])
                listed2 = rpc(proc, 6, "meetings.list")
                self.assertEqual(0, len(listed2["result"]))
                listed3 = rpc(proc, 7, "meetings.list", {"includeDeleted": True})
                self.assertEqual(1, len(listed3["result"]))

                restored = rpc(proc, 8, "meetings.restore", {"id": meeting["id"]})
                self.assertTrue(restored["result"]["ok"])

                dup = rpc(proc, 9, "meetings.duplicate", {"id": meeting["id"]})
                self.assertIn("copy", dup["result"]["title"].lower())
                listed4 = rpc(proc, 10, "meetings.list")
                self.assertEqual(2, len(listed4["result"]))

                status = rpc(proc, 11, "audio.status")
                self.assertIn("ready", status["result"])
            finally:
                proc.terminate()
                try:
                    proc.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    proc.kill()
                for s in (proc.stdin, proc.stdout, proc.stderr):
                    try:
                        if s:
                            s.close()
                    except Exception:
                        pass


if __name__ == "__main__":
    unittest.main()
