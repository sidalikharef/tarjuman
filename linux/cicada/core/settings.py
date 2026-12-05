from __future__ import annotations

import os

from . import jsonfmt
from .support import Log, Paths, follow_system_target, my_language, system_language, system_languages

DEFAULT_MODEL = "Ling-3.1-flash"


class AppSettings:
    FIELDS = {
        "target": "system",
        "sourceLanguage": "auto",
        "notesLanguage": "mine",
        "summaryLanguage": "default",
        "model": DEFAULT_MODEL,
        "aiProvider": "ling",
        "aiMode": "cloud",
        "localSttModel": "small",
        "localSttDevice": "cpu",
        "localSttCompute": "int8",
        "localTranslationDevice": "cpu",
        "aiModels": {},
        "aiHearModels": {},
        "aiVoiceModels": {},
        "aiCustomBase": "",
        "aiCustomVoiceBase": "",
        "aiCustomVoice": "",
        "aiCustomHearBase": "",
        "aiCustomNotesOwn": False,
        "aiCustomNotesBase": "",
        "aiCustomOnly": False,
        "view": "notes",
        "showInCapture": False,
        "onboarded": False,
        "heardSystemAudio": False,
        "sampleSeen": False,
        "speakLater": False,
        "trayHintShown": False,
        "showInDock": True,
        "uiLanguage": "system",
        "theme": "system",
        "recordAudio": True,
        "exportOn": False,
        "exportFolder": "",
        "fixMisheard": True,
        "askNames": True,
        "speakerVoices": True,
        "speakEnabled": False,
        "speakFrom": "system",
        "speakTo": "room",
        "speakVoices": {},
        "speakHeadphones": False,
        "listenSource": "system",
        "roomMic": "",
        "endWithApp": True,
        "silenceEnd": "prompt",
        "silenceMinutes": 10,
    }

    SOURCES = ("system", "room", "both")

    def __init__(self, **kw):
        for k, v in self.FIELDS.items():
            v = kw.get(k, v)
            setattr(self, k, dict(v) if isinstance(v, dict) else v)

    @property
    def target_code(self) -> str:
        return my_language(system_languages()) if self.target == "system" else self.target

    @property
    def source_code(self) -> str:
        # "auto" means detect from audio; explicit code pins recognition/translation source.
        return "" if self.sourceLanguage in ("", "auto", "system") else self.sourceLanguage

    @property
    def source_is_auto(self) -> bool:
        return self.sourceLanguage in ("", "auto", "system")

    def resolved_target(self, source: str | None) -> str:
        return follow_system_target(source, system_languages()) if self.target == "system" else self.target

    def ai_config(self):
        from .providers import config_from
        return config_from(self)

    def notes_code(self, choice: str | None = None, meeting: str | None = None) -> str:
        choice = choice or getattr(self, "summaryLanguage", "default") or self.notesLanguage
        if choice in ("default", "mine"):
            return self.target_code
        if choice == "source":
            return meeting or self.target_code
        if choice == "ui":
            return self.ui_code
        return choice

    def summary_code(self, choice: str | None = None, meeting: str | None = None) -> str:
        return self.notes_code(choice, meeting)

    @property
    def google_off(self) -> bool:
        return self.aiProvider == "custom" and self.aiCustomOnly

    @property
    def hears_room(self) -> bool:
        return self.listenSource != "system"

    @property
    def speak_from_code(self) -> str:
        return self.target_code if self.speakFrom == "system" else self.speakFrom

    @property
    def ui_code(self) -> str:
        return system_language() if self.uiLanguage == "system" else self.uiLanguage

    @property
    def interface_code(self) -> str:
        return self.ui_code

    def to_json(self) -> dict:
        return {k: getattr(self, k) for k in self.FIELDS}

    def save(self) -> None:
        try:
            os.makedirs(Paths.config(), exist_ok=True)
            with open(Paths.settings(), "w", encoding="utf-8") as f:
                f.write(jsonfmt.write(self.to_json()))
        except OSError as e:
            Log.d("settings: save failed %s" % type(e).__name__)

    @staticmethod
    def load() -> "AppSettings":
        try:
            if os.path.isfile(Paths.settings()):
                with open(Paths.settings(), encoding="utf-8") as f:
                    o = jsonfmt.parse_object(f.read())
                if o is not None:
                    kw = {k: o[k] for k, d in AppSettings.FIELDS.items() if k in o and type(o[k]) is type(d)}
                    _known_langs = {"mine","source","default","ui","ar","ar-DZ","en","fr","it","zh","zh-Hans","zh-Hant","ja","ko","es","de","pt","ru","tr"}
                    if kw.get("notesLanguage") not in _known_langs:
                        kw["notesLanguage"] = "mine"
                    if kw.get("summaryLanguage") not in _known_langs and "summaryLanguage" in kw:
                        kw["summaryLanguage"] = "default"
                    # migrate: summaryLanguage follows notesLanguage when missing
                    if "summaryLanguage" not in kw:
                        kw["summaryLanguage"] = {"mine": "default", "source": "source"}.get(kw.get("notesLanguage", "mine"), kw.get("notesLanguage", "default"))
                    if "sourceLanguage" in kw and kw.get("sourceLanguage") not in (None, "auto", "system") and kw.get("sourceLanguage") not in _known_langs:
                        kw["sourceLanguage"] = "auto"
                    kw.pop("listenSource", None)
                    return AppSettings(**kw)
        except OSError as e:
            Log.d("settings: unreadable, defaults used (%s)" % type(e).__name__)
        return AppSettings()
