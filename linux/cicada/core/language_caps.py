from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class LanguageCapability:
    code: str
    name: str
    native_name: str = ""
    speech_recognition: bool = False
    text_translation: bool = False
    speech_synthesis: bool = False
    ui_localization: bool = False
    rtl: bool = False
    experimental: bool = False
    notes: str = ""


# Capabilities describe what Tarjuman's language model/UI layer can represent.
# Actual speech/translation availability depends on the configured AI provider/model.
LANGUAGES: dict[str, LanguageCapability] = {
    "ar": LanguageCapability("ar", "Arabic", "العربية", speech_recognition=True, text_translation=True,
                             speech_synthesis=False, rtl=True,
                             notes="RTL supported. Speech/TTS depend on the configured provider."),
    "ar-DZ": LanguageCapability("ar-DZ", "Algerian Darija", "الدارجة الجزائرية", speech_recognition=True,
                                text_translation=True, speech_synthesis=False, rtl=True, experimental=True,
                                notes="Experimental. Quality depends on provider/model; may fall back to Arabic."),
    "en": LanguageCapability("en", "English", "English", speech_recognition=True, text_translation=True,
                             speech_synthesis=True, ui_localization=True),
    "fr": LanguageCapability("fr", "French", "Français", speech_recognition=True, text_translation=True,
                             speech_synthesis=True),
    "it": LanguageCapability("it", "Italian", "Italiano", speech_recognition=True, text_translation=True,
                             speech_synthesis=False, notes="Speech/TTS depend on the configured provider."),
    "zh": LanguageCapability("zh", "Chinese", "中文", speech_recognition=True, text_translation=True,
                             speech_synthesis=True, ui_localization=True,
                             notes="Use zh-Hans/zh-Hant variants where needed."),
    "zh-Hans": LanguageCapability("zh-Hans", "Chinese (Simplified)", "简体中文", speech_recognition=True,
                                  text_translation=True, speech_synthesis=True, ui_localization=True),
    "zh-Hant": LanguageCapability("zh-Hant", "Chinese (Traditional)", "繁體中文", speech_recognition=True,
                                  text_translation=True, speech_synthesis=False),
    "ja": LanguageCapability("ja", "Japanese", "日本語", speech_recognition=True, text_translation=True,
                             speech_synthesis=True, ui_localization=True),
    "ko": LanguageCapability("ko", "Korean", "한국어", speech_recognition=True, text_translation=True,
                             speech_synthesis=True, ui_localization=True),
    "es": LanguageCapability("es", "Spanish", "Español", speech_recognition=True, text_translation=True,
                             speech_synthesis=True),
    "de": LanguageCapability("de", "German", "Deutsch", speech_recognition=True, text_translation=True,
                             speech_synthesis=True),
    "pt": LanguageCapability("pt", "Portuguese", "Português", speech_recognition=True, text_translation=True,
                             speech_synthesis=True),
    "ru": LanguageCapability("ru", "Russian", "Русский", speech_recognition=True, text_translation=True,
                             speech_synthesis=False),
    "tr": LanguageCapability("tr", "Turkish", "Türkçe", speech_recognition=True, text_translation=True,
                             speech_synthesis=False),
}

# Priority order requested by product direction.
PRIORITY_CODES = ("ar", "en", "fr", "it", "zh")
# Exposed in pickers by default.
SOURCE_CODES = ("auto", "ar", "ar-DZ", "en", "fr", "it", "zh", "ja", "ko", "es", "de", "pt", "ru", "tr")
TARGET_CODES = ("ar", "en", "fr", "it", "zh", "ja", "ko", "es", "de", "pt", "ru", "tr")
SUMMARY_CODES = ("default", "source", "ar", "en", "fr", "it", "zh", "ja", "ko", "es", "de", "pt", "ru", "tr")
UI_CODES = ("system", "en", "ar", "fr", "it", "zh-Hans", "ja", "ko")


def normalize(code: str) -> str:
    code = (code or "").strip()
    if not code:
        return ""
    aliases = {
        "zh-cn": "zh-Hans", "zh_hans": "zh-Hans", "zh-hans": "zh-Hans",
        "zh-tw": "zh-Hant", "zh_hant": "zh-Hant", "zh-hant": "zh-Hant",
        "cn": "zh-Hans", "tw": "zh-Hant",
    }
    low = code.lower().replace("_", "-")
    if low in aliases:
        return aliases[low]
    if low in ("auto", "system", "default", "mine", "source", "ui"):
        return low
    if low in LANGUAGES:
        return low
    base = low.split("-")[0]
    # preserve regional Arabic for Darija
    if low == "ar-dz":
        return "ar-DZ"
    return base


def get(code: str) -> LanguageCapability | None:
    n = normalize(code)
    return LANGUAGES.get(n) or LANGUAGES.get(n.split("-")[0])


def label(code: str) -> str:
    n = normalize(code)
    if n == "auto":
        return "Auto detect"
    if n == "system":
        return "System"
    if n == "default":
        return "Default"
    if n == "source":
        return "Meeting language"
    c = get(n)
    if c is None:
        return code
    if c.experimental:
        return f"{c.name} (experimental)"
    return c.name


def native_label(code: str) -> str:
    c = get(code)
    return c.native_name if c and c.native_name else label(code)


def is_rtl(code: str) -> bool:
    c = get(code)
    return bool(c and c.rtl)


def can_translate(source: str, target: str) -> bool:
    s = get(source)
    t = get(target)
    if source in ("", "auto"):
        return bool(t and t.text_translation)
    return bool(s and t and s.text_translation and t.text_translation)


def can_recognize(code: str) -> bool:
    if code in ("", "auto"):
        return True
    c = get(code)
    return bool(c and c.speech_recognition)


def can_speak(code: str) -> bool:
    c = get(code)
    return bool(c and c.speech_synthesis)


def exposed_source_codes() -> list[str]:
    return list(SOURCE_CODES)


def exposed_target_codes() -> list[str]:
    return list(TARGET_CODES)


def provider_notes(code: str, provider: str) -> str:
    c = get(code)
    if c is None:
        return ""
    parts = []
    if c.experimental:
        parts.append("Experimental")
    if c.notes:
        parts.append(c.notes)
    if provider == "local" and c.code.startswith("ar"):
        parts.append("Local STT/translation quality may be limited; use cloud/hybrid for best results.")
    return " ".join(parts)
