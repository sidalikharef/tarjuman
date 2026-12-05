from __future__ import annotations

import io
import os
import shutil
import sys
import tempfile
import unittest
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

from cicada.core import export_service  # noqa: E402
from cicada.core.models import (  # noqa: E402
    MeetingNotes, NoteTopic, Session, TranscriptLine, now,
    SESSION_DRAFT, SESSION_RECORDING, SESSION_PAUSED, SESSION_COMPLETED, SESSION_INTERRUPTED,
)
from cicada.core.session_store import SessionStore  # noqa: E402
from cicada.core.settings import AppSettings  # noqa: E402
from cicada.core.support import Paths  # noqa: E402


class Base(unittest.TestCase):
    def setUp(self):
        self.home = tempfile.mkdtemp()
        Paths.home_override = self.home
        Paths.log_override = os.path.join(self.home, "log.txt")

    def tearDown(self):
        Paths.home_override = None
        Paths.log_override = None
        shutil.rmtree(self.home, ignore_errors=True)


def sample_session() -> Session:
    s = Session(id="20260401-120000", title="Weekly sync", description="Planning", startedAt=now())
    s.lines = [
        TranscriptLine(id="l1", t=0.0, speaker="them", src="Bonjour tout le monde", dst="Hello everyone", srcLang="fr", dstLang="en"),
        TranscriptLine(id="l2", t=5.0, speaker="me", src="Hello", dst="Bonjour", srcLang="en", dstLang="fr"),
    ]
    s.notes = MeetingNotes(summary="Team aligned.", topics=[NoteTopic(start=0.0, title="Intro", summary="Greetings", points=["Said hello"])])
    s.sourceLanguage = "auto"
    s.targetLanguage = "en"
    s.summaryLanguage = "default"
    s.tags = ["team"]
    s.folder = "Work"
    return s


class SessionModelTests(unittest.TestCase):
    def test_new_fields_round_trip(self):
        s = sample_session()
        s.favorite = True
        text = s.write()
        s2 = Session.read(text)
        self.assertEqual("Weekly sync", s2.title)
        self.assertEqual("Planning", s2.description)
        self.assertTrue(s2.favorite)
        self.assertEqual("Work", s2.folder)
        self.assertEqual(["team"], s2.tags)
        self.assertEqual("en", s2.targetLanguage)

    def test_legacy_record_without_new_fields_loads(self):
        text = '{\n  "hasAudio" : false,\n  "id" : "old",\n  "lines" : [\n\n  ],\n  "startedAt" : "2026-01-01T00:00:00Z",\n  "title" : "Old"\n}'
        s = Session.read(text)
        self.assertEqual("", s.description)
        self.assertFalse(s.favorite)
        self.assertIsNone(s.deletedAt)
        self.assertEqual([], s.tags)


class SessionStoreTests(Base):
    def test_crud_rename_description_folder_tags_favorite(self):
        store = SessionStore()
        s = store.create("My meeting", "desc")
        store.rename(s.id, "Renamed")
        store.set_description(s.id, "New desc")
        store.set_folder(s.id, "Sales")
        store.set_tags(s.id, ["alpha", "beta", "alpha"])
        store.toggle_favorite(s.id)
        got = store.get(s.id)
        self.assertEqual("Renamed", got.title)
        self.assertEqual("New desc", got.description)
        self.assertEqual("Sales", got.folder)
        self.assertEqual(["alpha", "beta"], got.tags)
        self.assertTrue(got.favorite)

    def test_trash_restore_and_purge(self):
        store = SessionStore()
        s = store.create("Trash me")
        store.trash(s.id)
        self.assertTrue(store.get(s.id).deleted)
        self.assertEqual([], store.visible())
        self.assertEqual(1, len(store.trashed()))
        store.untrash(s.id)
        self.assertFalse(store.get(s.id).deleted)
        self.assertEqual(1, len(store.visible()))
        store.trash(s.id)
        store.purge(s.id)
        self.assertIsNone(store.get(s.id))

    def test_duplicate_creates_independent_copy(self):
        store = SessionStore()
        s = store.create("Original")
        store.append(s.id, TranscriptLine(id="l1", t=0.0, speaker="them", src="hi"))
        store.set_folder(s.id, "Work")
        store.toggle_favorite(s.id)
        copy = store.duplicate(s.id)
        self.assertIsNotNone(copy)
        self.assertNotEqual(s.id, copy.id)
        self.assertTrue(copy.title.endswith("(copy)"))
        self.assertFalse(copy.favorite)
        self.assertIsNone(copy.deletedAt)
        self.assertEqual(1, len(store.get(copy.id).lines))
        store.update_line(copy.id, "l1", src="changed")
        self.assertEqual("hi", store.get(s.id).lines[0].src)
        self.assertEqual("changed", store.get(copy.id).lines[0].src)

    def test_update_and_delete_line(self):
        store = SessionStore()
        s = store.create("Edit")
        store.append(s.id, TranscriptLine(id="l1", t=0.0, speaker="them", src="helo", dst="hola"))
        store.update_line(s.id, "l1", src="hello", dst="hello-en")
        got = store.get(s.id).lines[0]
        self.assertEqual("hello", got.src)
        self.assertEqual("hello-en", got.dst)
        store.delete_line(s.id, "l1")
        self.assertEqual([], store.get(s.id).lines)

    def test_search_and_filters(self):
        store = SessionStore()
        a = store.create("Alpha meeting")
        b = store.create("Beta meeting")
        store.append(a.id, TranscriptLine(id="l1", t=0.0, speaker="them", src="budget review"))
        store.set_folder(a.id, "Finance")
        store.toggle_favorite(a.id)
        store.trash(b.id)
        self.assertEqual([a.id], [s.id for s in store.search("budget")])
        self.assertEqual([a.id], [s.id for s in store.favorites()])
        self.assertEqual(["Finance"], store.folders())
        self.assertEqual([a.id], [s.id for s in store.by_folder("Finance")])

    def test_recover_interrupted_session(self):
        store = SessionStore()
        s = store.begin()
        store.append(s.id, TranscriptLine(id="l1", t=0.0, speaker="them", src="hi"))
        # simulate crash: live cleared but endedAt not set
        with store._gate:
            store._sessions[s.id].endedAt = None
            store.live = None
            store._dirty.add(s.id)
        store.flush()
        store2 = SessionStore()
        got = store2.get(s.id)
        self.assertIsNotNone(got)
        self.assertIsNotNone(got.endedAt)
        self.assertEqual(1, len(got.lines))

    def test_per_meeting_language_preferences(self):
        store = SessionStore()
        s = store.create("Lang")
        store.set_languages(s.id, source="fr", target="en", summary="ar")
        got = store.get(s.id)
        self.assertEqual("fr", got.sourceLanguage)
        self.assertEqual("en", got.targetLanguage)
        self.assertEqual("ar", got.summaryLanguage)


class SettingsTests(Base):
    def test_new_language_settings_round_trip(self):
        s = AppSettings(sourceLanguage="fr", target="en", notesLanguage="source", summaryLanguage="ar", uiLanguage="en", theme="dark")
        s.save()
        loaded = AppSettings.load()
        self.assertEqual("fr", loaded.sourceLanguage)
        self.assertEqual("en", loaded.target)
        self.assertEqual("ar", loaded.summaryLanguage)
        self.assertEqual("en", loaded.uiLanguage)
        self.assertEqual("dark", loaded.theme)

    def test_summary_code_resolves(self):
        s = AppSettings(target="en", summaryLanguage="default", notesLanguage="mine")
        self.assertEqual("en", s.summary_code())
        s.summaryLanguage = "source"
        self.assertEqual("fr", s.summary_code(meeting="fr"))
        s.summaryLanguage = "ar"
        self.assertEqual("ar", s.summary_code(meeting="fr"))

    def test_source_auto_default(self):
        s = AppSettings()
        self.assertTrue(s.source_is_auto)
        self.assertEqual("", s.source_code)


class ExportServiceTests(Base):
    def test_export_formats(self):
        store = SessionStore()
        s = sample_session()
        store.import_session(s)
        out = os.path.join(self.home, "out")
        os.makedirs(out)
        cases = ["markdown", "txt", "json", "csv", "srt", "vtt", "docx", "pdf"]
        for fmt in cases:
            path = os.path.join(out, export_service.default_filename(s, fmt))
            result = export_service.export_session(s, store, fmt, path)
            self.assertTrue(os.path.isfile(result), fmt)
            self.assertGreater(os.path.getsize(result), 0, fmt)

        with open(os.path.join(out, export_service.default_filename(s, "markdown")), encoding="utf-8") as f:
            md = f.read()
        self.assertIn("Weekly sync", md)
        self.assertIn("Bonjour tout le monde", md)
        with open(os.path.join(out, export_service.default_filename(s, "txt")), encoding="utf-8") as f:
            txt = f.read()
        self.assertNotIn("**", txt)
        with open(os.path.join(out, export_service.default_filename(s, "csv")), encoding="utf-8") as f:
            csv_text = f.read()
        self.assertIn("source_text", csv_text)
        with open(os.path.join(out, export_service.default_filename(s, "vtt")), encoding="utf-8") as f:
            vtt = f.read()
        self.assertTrue(vtt.startswith("WEBVTT"))
        with open(os.path.join(out, export_service.default_filename(s, "srt")), encoding="utf-8") as f:
            srt = f.read()
        self.assertIn("-->", srt)

        # DOCX is a zip containing document.xml
        with zipfile.ZipFile(os.path.join(out, export_service.default_filename(s, "docx"))) as z:
            names = z.namelist()
            self.assertIn("word/document.xml", names)
            xml = z.read("word/document.xml").decode("utf-8")
            self.assertIn("Weekly sync", xml)

        with open(os.path.join(out, export_service.default_filename(s, "pdf")), "rb") as f:
            pdf = f.read()
        self.assertTrue(pdf.startswith(b"%PDF"))

    def test_export_audio_missing_raises(self):
        store = SessionStore()
        s = sample_session()
        store.import_session(s)
        with self.assertRaises(FileNotFoundError):
            export_service.export_session(s, store, "audio", os.path.join(self.home, "x.m4a"))

    def test_snapshot_export_works_for_active_like_session(self):
        store = SessionStore()
        s = sample_session()
        store.import_session(s)
        snap = store.snapshot(s.id)
        self.assertIsNotNone(snap)
        # mutate original after snapshot
        store.update_line(s.id, "l1", src="CHANGED")
        path = os.path.join(self.home, "snap.txt")
        export_service.export_session(snap, store, "txt", path)
        with open(path, encoding="utf-8") as f:
            data = f.read()
        self.assertIn("Bonjour tout le monde", data)
        self.assertNotIn("CHANGED", data)


if __name__ == "__main__":
    unittest.main()


class MeetingLifecycleTests(Base):
    def test_create_makes_draft_without_fake_ended_at(self):
        store = SessionStore()
        s = store.create("Draft")
        got = store.get(s.id)
        self.assertEqual(SESSION_DRAFT, got.state)
        self.assertEqual(SESSION_DRAFT, got.effective_state)
        self.assertIsNone(got.endedAt)

    def test_begin_and_end_set_recording_and_completed_states(self):
        store = SessionStore()
        s = store.begin()
        self.assertEqual(SESSION_RECORDING, store.get(s.id).state)
        store.append(s.id, TranscriptLine(id="l1", t=0.0, speaker="them", src="hi"))
        store.end(s.id)
        got = store.get(s.id)
        self.assertEqual(SESSION_COMPLETED, got.state)
        self.assertIsNotNone(got.endedAt)

    def test_recover_interrupted_marks_active_session_not_draft(self):
        store = SessionStore()
        s = store.begin()
        store.append(s.id, TranscriptLine(id="l1", t=0.0, speaker="them", src="hi"))
        with store._gate:
            store._sessions[s.id].endedAt = None
            store._sessions[s.id].state = SESSION_RECORDING
            store.live = None
            store._dirty.add(s.id)
        store.flush()
        store2 = SessionStore()
        got = store2.get(s.id)
        self.assertEqual(SESSION_INTERRUPTED, got.state)
        self.assertIsNotNone(got.endedAt)

        # draft should not be turned into interrupted
        store3 = SessionStore()
        d = store3.create("Draft")
        with store3._gate:
            store3._sessions[d.id].endedAt = None
            store3._sessions[d.id].state = SESSION_DRAFT
            store3._dirty.add(d.id)
        store3.flush()
        store4 = SessionStore()
        gotd = store4.get(d.id)
        self.assertEqual(SESSION_DRAFT, gotd.state)
        self.assertIsNone(gotd.endedAt)

    def test_state_round_trip_legacy_inference(self):
        legacy = Session.read('{"id":"x","title":"Old","startedAt":"2026-01-01T00:00:00Z","lines":[{"id":"l1","t":0,"speaker":"them","src":"hi","srcLang":"en","dstLang":"fr"}],"hasAudio":false}')
        self.assertEqual(SESSION_INTERRUPTED, legacy.effective_state)
        done = Session.read('{"id":"x","title":"Old","startedAt":"2026-01-01T00:00:00Z","endedAt":"2026-01-01T00:10:00Z","lines":[],"hasAudio":false}')
        self.assertEqual(SESSION_COMPLETED, done.effective_state)
        draft = Session(id="d", title="d", state=SESSION_DRAFT)
        self.assertEqual(SESSION_DRAFT, Session.read(draft.write()).effective_state)


class ListenLifecycleTests(Base):
    def test_pause_resume_updates_session_state(self):
        from cicada.core.listen import ListenEngine
        from cicada.core.ling import LingClient
        from cicada.core.notes import NotesEngine
        from cicada.core.translator import Translator

        class Key:
            def read(self):
                return None

        store = SessionStore()
        settings = AppSettings()
        ling = LingClient(Key(), config=settings.ai_config)
        engine = ListenEngine(ling, Translator(ling), store, NotesEngine(ling, store), settings)
        s = store.begin()
        engine.session_id = s.id
        engine.listening = True
        engine.paused = False

        engine.pause()
        self.assertTrue(engine.paused)
        self.assertEqual(SESSION_PAUSED, store.get(s.id).state)

        engine.resume()
        self.assertFalse(engine.paused)
        self.assertEqual(SESSION_RECORDING, store.get(s.id).state)
