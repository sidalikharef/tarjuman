from __future__ import annotations

import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

# Skip cleanly when GTK/display is unavailable.
try:
    import gi
    gi.require_version('Gtk', '3.0')
    gi.require_version('Gdk', '3.0')
    from gi.repository import Gtk, GLib
    DISPLAY = bool(os.environ.get('DISPLAY') or os.environ.get('WAYLAND_DISPLAY'))
except Exception:
    Gtk = None
    GLib = None
    DISPLAY = False

from cicada.core.support import Paths  # noqa: E402
from cicada.core.session_store import SessionStore  # noqa: E402
from cicada.core.models import SESSION_DRAFT, SESSION_COMPLETED  # noqa: E402


@unittest.skipUnless(DISPLAY and Gtk is not None, "GTK display not available")
class GtkIntegrationTests(unittest.TestCase):
    def setUp(self):
        self.home = tempfile.mkdtemp()
        self.old_home = Paths.home_override
        Paths.home_override = self.home

    def tearDown(self):
        Paths.home_override = self.old_home
        shutil.rmtree(self.home, ignore_errors=True)

    def _pump(self, ms=50):
        ctx = GLib.MainContext.default()
        end = GLib.get_monotonic_time() + ms * 1000
        while GLib.get_monotonic_time() < end:
            while ctx.pending():
                ctx.iteration(False)
            GLib.usleep(10000)

    def test_records_window_builds_and_session_actions(self):
        from cicada.app.main import Controller

        class App(Gtk.Application):
            def __init__(self):
                super().__init__(application_id='com.test.tarjuman')

        app = App()
        app.register(None)
        controller = Controller(app)
        # Avoid real audio/startup side effects
        controller.launch = lambda *a, **k: None
        controller.show_notes = lambda *a, **k: None
        controller.show_settings = lambda *a, **k: None
        controller.show_onboarding = lambda *a, **k: None
        controller.toggle_listening = lambda *a, **k: None
        controller.request_stop = lambda *a, **k: None
        controller.start_listening = lambda *a, **k: None
        controller.start_meeting = lambda *a, **k: None
        controller.stop_meeting = lambda *a, **k: None
        controller.toggle_pause = lambda *a, **k: None

        from cicada.app.records_window import RecordsWindow
        w = RecordsWindow(controller)
        w.show_all()
        self._pump(100)

        # create draft
        s = controller.store.create("Draft meeting", "desc")
        controller.store.set_state(s.id, SESSION_DRAFT)
        w.fill()
        self._pump(50)
        self.assertIsNotNone(controller.store.get(s.id))
        self.assertEqual(SESSION_DRAFT, controller.store.get(s.id).effective_state)

        # cancel-like behavior: no extra session created by fill
        count_before = len(controller.store.all(include_deleted=True))
        w.fill()
        self._pump(50)
        self.assertEqual(count_before, len(controller.store.all(include_deleted=True)))

        # select and render detail
        w.selected = s.id
        w.show_detail()
        self._pump(50)

        # trash / restore
        controller.store.trash(s.id)
        w.fill()
        self._pump(20)
        self.assertTrue(controller.store.get(s.id).deleted)
        controller.store.untrash(s.id)
        w.fill()
        self._pump(20)
        self.assertFalse(controller.store.get(s.id).deleted)

        # duplicate
        copy = controller.store.duplicate(s.id)
        self.assertIsNotNone(copy)
        self.assertNotEqual(copy.id, s.id)

        # export
        from cicada.core import export_service
        out = os.path.join(self.home, "export.md")
        export_service.export_session(controller.store.get(s.id), controller.store, "markdown", out)
        self.assertTrue(os.path.exists(out))

        # restart/persistence
        controller2 = Controller(app)
        got = controller2.store.get(s.id)
        self.assertIsNotNone(got)
        self.assertEqual("Draft meeting", got.title)

        w.destroy()


if __name__ == "__main__":
    unittest.main()
