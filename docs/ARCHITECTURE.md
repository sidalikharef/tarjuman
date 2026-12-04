# Architecture

Tarjuman keeps the Cicada architecture and renames the product. The macOS app is the reference implementation; the Windows, Android, iOS and Linux apps follow its prompts, record format and behaviour. This document is the map for changing any of them.

## Product surfaces

- Menu bar panel (macOS), tray app (Windows/Linux): start/stop listening, quick language and source controls, live subtitles, room translation.
- Live notes window: transcripts, translations, speakers, notes and audio controls. On macOS it is a non-activating panel that never takes focus.
- Main window: meeting records, search, playback, export and sharing.
- Settings and onboarding: system audio, sample meeting, Ling key, speaking and permissions.
- Speaking: hold the shortcut, speak, and hear the translation through a virtual microphone (BlackHole on macOS).

## Repository map

| Path | What it is |
| --- | --- |
| `Sources/Cicada` | macOS app, engines and SwiftUI/AppKit views. One concern per file. |
| `Sources/CicadaIcon` | macOS icon renderer. |
| `Resources` | Shared localization, sample media, icon and privacy strings. |
| `ios` | iPhone/iPad app, broadcast extension and Live Activity. |
| `windows` | WPF/C# app, core engine, CLI and packaging. |
| `android` | Kotlin app, foreground listening service and tiles. |
| `linux` | Python 3 + PyGObject GTK 3 app, core engine and packaging. |
| `server` | Cloudflare Worker/D1/R2 service for the site and shared meetings. |
| `site` | Static multilingual website and setup page. |
| `scripts` | Build, release, localization and validation tools shared by the Mac app. |
| `tools` | Development helpers, including `lsctl`. |
| `docs` | Architecture, platform plans and project documentation. |

## macOS reference

- Swift 6, SwiftUI + AppKit, no `.xcodeproj`, Command Line Tools only.
- `AppModel` owns application state and wires the engines:
  - `ListenEngine`: language detection, speech recognition, segmenting, translation and record creation.
  - `SpeakEngine`: push-to-talk room speech and virtual microphone output.
  - `Notes`: meeting notes generation.
  - `Ling`: the only AI client; rate gate, priorities, thinking disabled and prompts.
  - `AudioRouter`: serial queue for Core Audio buffers from the process tap and microphone.
- Speech recognition uses `SpeechAnalyzer` / `SpeechTranscriber` on macOS 26 and later, with `SFSpeechRecognizer` fallback on older systems.
- On-device translation uses Apple's `Translation` framework when available. Partial text is translated by Google, never by Ling.
- The bundled Core ML voiceprint model (`SpeakerID.swift`) groups speakers; names are stored per meeting.
- System audio is captured with a Core Audio process tap. Microphone capture is used for room listening and speaking.
- UI and engine state are `@MainActor`; audio callbacks hand buffers to `AudioRouter`.

## Linux implementation

The Linux app is a faithful port rather than a wrapper.

- Python 3.10+ with PyGObject and GTK 3. No third-party Python packages.
- `linux/cicada/app`: GTK application, tray/AppIndicator, notes window, settings, onboarding and shortcuts.
- `linux/cicada/core`: engines without UI.
  - `listen.py`: capture, language detection, recognition, segmenting and delivery.
  - `translator.py`, `ling.py`, `providers.py`: translation and AI provider access.
  - `roommic.py`, `voices.py`, `speak.py`: room microphone, speaker grouping and speech output.
  - `session_store.py`, `support.py`: records and paths.
  - `share.py`, `ed25519.py`, `proxy.py`: sharing, signing and local proxy helpers.
- Audio capture uses `ctypes` with `libpulse-simple` and PipeWire's PulseAudio compatibility. There is no compile-time PulseAudio dependency.
- Recording and playback use GStreamer. AAC encoding requires one of `fdkaacenc`, `avenc_aac`, `voaacenc` or `faac`; playback requires an AAC decoder.
- Tray integration uses libayatana-appindicator. On GNOME/Wayland the app runs under XWayland because the tray and global shortcut surfaces need it.
- The voiceprint native library is built in `linux/native` and loaded through `ctypes`.

## Windows implementation

- .NET 10, WPF in code (no XAML), WinForms only for the tray icon. No NuGet packages.
- `Cicada.Core` contains provider access, recording, session storage, speaker grouping and support code.
- `Cicada.Cli` is the developer/test entry point.
- Audio capture uses WASAPI; virtual microphone and room speech follow the same product rules as the Mac app.
- The installer is a single self-contained executable.

## Android implementation

- Kotlin, Gradle, no third-party dependencies beyond the Android/Kotlin toolchain.
- `android/core`: shared engine code, provider access, records and support.
- `android/app`: Compose UI, foreground listening service, tiles and settings.
- Audio capture uses `AudioPlaybackCapture` for media playback and the microphone for room listening, with the same permission and privacy model as the Mac app.

## iOS implementation

- SwiftUI app with a broadcast upload extension and a Live Activity.
- Reuses the same provider and record concepts as the Mac app.
- Microphone and speech recognition permission strings live in `ios/Resources/Info.plist` and must match the shared privacy copy.

## AI access

All AI calls go through the platform equivalent of `LingClient`.

- Providers: Ling, OpenRouter, ZenMux, OpenAI and a custom OpenAI-compatible service.
- Ling is the default and is required for cloud audio understanding, voice cloning and Ling models.
- `thinking` / reasoning is disabled for every call. Text content goes in the system message.
- Rate limiting, request priority, retries and error classification are centralized in the client.
- Keys are stored only in owner-readable files (`AIKey`, `ShareStore` equivalents), never in preferences, logs or exports.
- Partial recognition text is translated by Google, never by Ling.

## Languages

Language tables are intentionally narrow and platform-specific today.

- macOS `Languages.swift`: source and target languages include English, Japanese, Simplified/Traditional Chinese, Korean, Spanish, French, German and Portuguese. Arabic is not yet in the picker.
- Linux `core/voices.py`: `ROOM_LANGUAGES` is `en, zh-CN, zh-TW, ja, ko, es, fr, de`; general source/target lists are in `core/support.py`.
- The `_ENGLISH` map can name Arabic (`ar`) for display, but there is no end-to-end Arabic recognition, translation or voice validation.
- Adding Arabic requires the language table, picker, prompts, TTS voices, RTL layout, fonts, tests and real audio checks for every platform. Do not advertise Arabic before that passes.

## Records

The record format is shared byte for byte across platforms.

- Records live under the app's application-support (macOS/iOS), app-data (Android), or XDG data directory (Linux).
- Each meeting is a folder named by its start timestamp (`yyyyMMdd-HHmmss`) containing:
  - `session.json`: title, timestamps, transcript lines, speaker names/profiles, notes and source metadata.
  - `system.m4a`, `mic.m4a`, `room.m4a`: optional audio tracks.
- A transcript line has an id, time offset, speaker, source text, optional translation, source/target language, optional voice and provider metadata.
- The Mac app writes the canonical format; ports read and write it without translation.
- Tests must keep cross-platform compatibility when fields are added.

## Storage and privacy

- API keys and share tokens are owner-readable files only (`0600`); never prefs, logs or exports.
- Recognition is on-device on Apple silicon where the model is available. Other platforms and fallback paths may send audio to a configured cloud provider; the UI must say so.
- Notes can be generated locally or through a configured provider, depending on settings and availability.
- Shared meetings use the Worker in `server/`; share tokens are signed and scoped.
- Exports are explicit user actions and never include secrets.

## Build and release

- One semver version in `VERSION`; every platform reads it.
- Mac: `scripts/test.sh`, `scripts/build.sh`, `scripts/package.sh`, `scripts/release.sh`.
- Linux: `linux/scripts/test.sh`, `build.sh`, `smoke.sh`; release tarball includes both x86_64 and aarch64 voiceprint libraries.
- Windows: `windows/scripts/build.sh` on Windows.
- Android: Gradle release build on a configured machine.
- iOS: Xcode build and archive on a Mac.
- CI: GitHub Actions workflows for Mac, Linux, Windows and Android; Fedora coverage lives in `docs/development/FEDORA.md`.

## Extension points

- Add a provider in the platform provider table, the settings picker, the AI client and tests. Never bypass the client.
- Add a language in every platform language table, prompt set, voice list, store and test fixture.
- Add a record field in the Mac model first, then the ports, with migration/default handling and a cross-platform test.
- Add a UI string in the Chinese source first, then run `python3 scripts/strings.py` and update `Resources/{en,ja,ko}.lproj` and the Linux/Windows/Android/iOS equivalents.
- Keep the icon geometry in `CicadaLogo`, `Sources/CicadaIcon` and `site/icon.svg` in step.

## Upstream

Tarjuman is derived from Cicada (`https://github.com/wquguru/cicada`) under the Apache License 2.0. Preserve upstream copyright notices, license text and attribution. Product naming may change; internal identifiers, bundle ids and record formats stay compatible unless a migration is written and tested.
