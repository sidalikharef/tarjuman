# Roadmap

The first milestone is a truthful, installable Tarjuman on Fedora that preserves the Cicada engine. Arabic is the first new language, not a claim to ship before it works.

## Phase 0: rebrand and baseline

- Preserve git history, Apache 2.0 notices and upstream attribution.
- Rename user-facing product surfaces, metadata, docs and site copy to Tarjuman.
- Ship a Tarjuman icon and palette on Linux and the website.
- Keep compatibility identifiers stable: bundle ids, `CICADA_HOME`, record fields, Worker paths and release asset names.
- Add Fedora build/test/smoke instructions and CI.
- Done when the Linux tarball installs on Fedora 45, tests pass, the tray and system audio work, and no user-facing Cicada branding remains except attribution.

## Phase 1: Fedora packaging

- Add a native Fedora package or COPR spec for the GTK app and voiceprint library.
- Declare runtime dependencies: GTK 3, PyGObject, PulseAudio client libraries, PipeWire/WirePlumber, libayatana-appindicator, GStreamer AAC.
- Add a `.desktop` entry, AppStream metadata, icons and MIME handling.
- Make the app launch correctly under GNOME Wayland with XWayland fallback.
- Verify upgrade and uninstall paths for `~/.local/lib/cicada` and XDG data.
- Done when `dnf install tarjuman` (or COPR) gives a working tray app with a valid key and real sound.

## Phase 2: Arabic foundation

- Add `ar` to source and target language tables on every platform.
- Add Arabic to prompts, language detection, notes and meeting titles.
- Enable RTL layout in the notes window and records.
- Bundle or select an Arabic-capable font (IBM Plex Sans Arabic) and verify shaping.
- Add Arabic UI strings under `Resources/ar.lproj` and platform equivalents.
- Add unit tests for language tables, prompt selection, normalization and record round-trips.
- Done when Arabic text is detected, transcribed, translated, stored and rendered RTL without layout breakage.

## Phase 3: Arabic audio quality

- Validate recognition with real Arabic audio: MSA, Egyptian, Gulf and Levantine.
- Tune segmentation, punctuation and speaker grouping for Arabic.
- Select and test Arabic TTS voices; never speak untranslated text.
- Test code-switching between Arabic and English/French.
- Add audio fixtures and regression notes.
- Done when native speakers rate transcripts and translations usable in a real meeting.

## Phase 4: Linux polish

- Add PulseAudio/PipeWire device selection and recovery after device changes.
- Verify global shortcuts on GNOME, KDE and Xfce.
- Add Flatpak as an optional channel if it can access system audio and the tray honestly.
- Improve notifications, autostart and update checks.
- Add a Fedora VM test lane and real-sound checklist.
- Done when the Fedora app matches the Mac app's core meeting flow.

## Phase 5: trust and distribution

- Publish checksums and signed release artifacts.
- Add a privacy page that distinguishes on-device and cloud paths by platform.
- Add a public changelog in Chinese and English.
- Publish `https://tarjumanhub.com` with Arabic, English, Chinese, Japanese and Korean pages.
- Add contribution, security and code-of-conduct files.
- Done when a new contributor can build and test on Fedora from the README alone.

## Non-goals for now

- Claiming Arabic on Intel Macs or any path that sends audio to the cloud without saying so.
- Bundling the GPL BlackHole driver.
- Replacing the record format or bundle ids without a migration.
- Shipping a release from this fork before the upstream attribution and licenses are intact.

## Phase 2 implementation plan: Arabic, English, French, Italian, Mandarin Chinese

### Scope
- Add bidirectional translation among Arabic (`ar`), English (`en`), French (`fr`), Italian (`it`), and Mandarin Chinese (`zh-CN`/`zh-TW` as Chinese variants) after each path is validated.
- Keep Arabic as unsupported until Phase 2/3 acceptance passes on every target platform. Do not expose it in UI before tests.

### Current audit
- Mac source languages: `en, ja, zh-CN, ko, es, fr, de, pt`; targets include `zh-CN, zh-TW, en, ja, ko, es, fr, de, pt` (`Sources/Cicada/Languages.swift`).
- Linux room languages: `en, zh-CN, zh-TW, ja, ko, es, fr, de` (`linux/cicada/core/voices.py`).
- Windows/Android/iOS language tables must be audited to parity before adding Arabic/Italian.
- Translation paths: Google Translate draft/fallback (`Sources/Cicada/Translator.swift`, `linux/cicada/core/translator.py`); Ling/OpenAI-compatible provider chat for sentence/fix/hear where configured (`LingClient`, `linux/cicada/core/ling.py`, `providers.py`).
- Speech: on-device recognition depends platform APIs/models; cloud hear path exists through provider audio chat; TTS via platform/provider voices. Arabic TTS/STT capability is unverified.

### Required work
1. **Language tables/parity**: add `ar` and `it` to all platform source/target lists, locale mappings, BCP-47 normalization, and persistence migration; keep saved values compatible.
2. **Arabic text pipeline**: Unicode normalization, punctuation, RTL marks/bidi isolation, Arabic-capable font fallback, mixed-script layout, right-to-left transcript/notes/records/export/search.
3. **Speech recognition**: evaluate Arabic MSA + dialects on macOS SpeechAnalyzer/Speech, Windows, Android, Linux cloud hear; measure WER/latency; add fixtures and manual native-speaker checks.
4. **Speech synthesis**: evaluate Arabic and Italian voices per platform/provider; block speaking when translation/TTS unavailable; add voice selection and sample verification.
5. **Translation quality**: verify bidirectional pairs ar↔en, ar↔fr, ar↔it, ar↔zh, plus en↔fr↔it↔zh; glossary/names/fixes for Arabic script; keep Google/Ling/provider behavior explicit.
6. **UI/RTL**: mirror layout where needed, keep language chips readable, test notes window, records, exports, share pages, and mobile live captions.
7. **Tests**: unit tests for language tables, normalization, record round-trip, RTL formatting; audio fixtures for Arabic/Italian; Fedora smoke with valid key.

### Arabic speech/TTS/RTL investigation
- **STT**: verify on-device availability by OS/platform; for Linux prioritize provider-backed hear path until a local Arabic model is packaged. Test MSA, Levantine, Gulf, Egyptian; code-switching with English/French.
- **TTS**: verify system voices first; provider TTS only with explicit opt-in and no untranslated speech. Test diacritics omission, punctuation, names.
- **RTL rendering**: GTK/Pango, SwiftUI/UIKit/AppKit, Android Compose/View, Windows WPF all need bidi validation; exports must preserve direction.

### Algerian Darija
- Treat as separate from MSA: label explicitly `ar-DZ`/Darija if supported. Do not claim Arabic support implies Darija. Requires dedicated eval set, prompt/normalization rules, and likely custom glossary/model selection.

### Provider/cost model
- **Local/free-ish**: on-device recognition/TTS where OS provides it; Linux local models possible later but not shipped now. No API key, but hardware/OS dependent.
- **Google Translate endpoint**: currently used as draft/fallback; no user key in current design, but availability/rate limits apply and data leaves device.
- **Ling**: paid API key; supports text/hear/TTS per config; best current integrated path. Required for current full cloud flow.
- **OpenAI-compatible providers (OpenRouter/ZenMux/custom)**: paid keys by provider/model; capabilities vary; need per-model validation before enabling Arabic/Italian claims.
- **Rule**: document per-feature data path and key requirement in UI/docs before enabling.

### Delivery order
1. Audit parity and add hidden feature-flagged language table entries.
2. RTL/text/layout foundation + unit tests.
3. Arabic STT evaluation matrix; pick default path per platform.
4. Arabic TTS evaluation and safe fallback.
5. Italian add-on (lower risk, Latin script) and bidirectional matrix tests.
6. Darija experiment behind separate label only after MSA baseline.

### Acceptance
- No “Arabic supported” claim until real audio, RTL, storage, export, and TTS pass on supported platforms.
- Bidirectional matrix green for ar/en/fr/it/zh-CN with documented caveats for dialects, Darija, and cloud/local paths.
