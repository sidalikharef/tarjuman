from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class LanguageCapability:
    code: str
    name: str
    speech_recognition: bool = False
    text_translation: bool = False
    speech_synthesis: bool = False
    ui_localization: bool = False
    rtl: bool = False
    provider_restricted: tuple[str, ...] = ()
    notes: str = ""


# Initial target languages for Tarjuman. Capabilities describe what is currently
# safe to expose; unsupported paths must remain hidden.
LANGUAGES: dict[str, LanguageCapability] = {
    "ar": LanguageCapability("ar", "Arabic", text_translation=True, rtl=True,
                             notes="Planned. STT/TTS/UI validation required before exposure."),
    "en": LanguageCapability("en", "English", speech_recognition=True, text_translation=True,
                             speech_synthesis=True, ui_localization=True),
    "fr": LanguageCapability("fr", "French", speech_recognition=True, text_translation=True,
                             speech_synthesis=True),
    "it": LanguageCapability("it", "Italian", text_translation=True,
                             notes="Planned. STT/TTS/UI validation required before exposure."),
    "zh": LanguageCapability("zh", "Mandarin Chinese", speech_recognition=True, text_translation=True,
                             speech_synthesis=True, ui_localization=True,
                             notes="Use zh-CN/zh-TW variants where needed."),
}

TARGET_CODES = ("ar", "en", "fr", "it", "zh")


def get(code: str) -> LanguageCapability | None:
    return LANGUAGES.get((code or "").split("-")[0].lower())


def can_translate(source: str, target: str) -> bool:
    s = get(source)
    t = get(target)
    return bool(s and t and s.text_translation and t.text_translation)


def can_recognize(code: str) -> bool:
    c = get(code)
    return bool(c and c.speech_recognition)


def can_speak(code: str) -> bool:
    c = get(code)
    return bool(c and c.speech_synthesis)


def is_rtl(code: str) -> bool:
    c = get(code)
    return bool(c and c.rtl)


def exposed_source_codes() -> list[str]:
    # Only expose languages whose STT path is validated.
    return [c for c, v in LANGUAGES.items() if v.speech_recognition]


def exposed_target_codes() -> list[str]:
    # Only expose languages whose translation path is validated end-to-end.
    return [c for c, v in LANGUAGES.items() if v.text_translation and v.speech_recognition]
