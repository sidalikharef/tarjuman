<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="Tarjuman icon">
</p>

<h1 align="center">Tarjuman · ترجمان</h1>

<p align="center">
  Every language, one shortcut.<br>
  Live translated subtitles, bilingual meeting records, speaker-aware notes and room interpreting on Mac, Windows, Linux, Android, iPhone and iPad.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-early%20development-B6A1FF" alt="Status: early development">
  <img src="https://img.shields.io/badge/macOS-14.4%2B-black" alt="macOS 14.4+">
  <img src="https://img.shields.io/badge/Windows-10%202004%2B-black" alt="Windows 10 2004+">
  <img src="https://img.shields.io/badge/Fedora-45%2B-black" alt="Fedora 45+">
  <img src="https://img.shields.io/badge/Android-10%2B-black" alt="Android 10+">
  <img src="https://img.shields.io/badge/iOS-26%2B-black" alt="iOS 26+">
  <img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="Apache-2.0">
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.ar.md">العربية</a></p>

> [!IMPORTANT]
> Tarjuman is in early development. It is a rebrand of [Cicada](https://github.com/wquguru/cicada), and the engine is being verified platform by platform. There are no Tarjuman binary releases yet. Fedora/Linux is the current working baseline; other platforms keep their upstream source and are not yet verified under the new name.

## What it does

Tarjuman listens to what your computer plays or to the people in the room and turns it into:

- live bilingual subtitles with automatic language detection;
- a bilingual transcript with speaker separation;
- structured meeting notes, conclusions, to-dos and a glossary;
- translated speech the other side can hear in the meeting.

On Apple silicon Macs, speech recognition runs on device. On Intel Macs, Windows, Linux and Android, recognition uses a configured cloud AI service. The UI must always be clear about which path is active.

## Status

| Platform | Current state |
| --- | --- |
| Linux / Fedora | Verified on Fedora 45: 360 unit tests pass, build and smoke test pass, system audio and tray work. Rebranding is in progress. |
| Web (temporary) | Localized 5-locale website deployed as `tarjuman-web:aa0b01b` (`/en /fr /ar /it /zh-cn`) with staged deploy verification/rollback script. |
| Desktop (Tauri shell) | Localization wiring in progress on `feat/modern-monorepo` (5 locales, persisted selector, RTL direction handling). Not a signed/released desktop build. |
| Mobile (Expo) | Localization wiring in progress on `feat/modern-monorepo` (5 locales, persisted selector, RTL handling). Manifest regression passed on dynamic port; no store release. |
| macOS / Windows / Android / iOS upstream apps | Present in repo; not rebuilt or verified under the new monorepo migration. |

Arabic is the first new language on the roadmap. It is not shipped yet. Do not expect Arabic recognition, translation, right-to-left layout or voices until the roadmap milestones pass real audio tests.

## Languages

Current language tables cover English, Simplified and Traditional Chinese, Japanese, Korean, Spanish, French, German and Portuguese. The exact list differs slightly by platform. See [docs/ROADMAP.md](docs/ROADMAP.md) for the Arabic plan.

## Install on Fedora

Prerequisites:

```bash
sudo dnf install -y \
  python3 python3-gobject gtk3 libayatana-appindicator-gtk3 \
  pulseaudio-libs pipewire wireplumber pulseaudio-utils \
  gstreamer1-plugins-base gstreamer1-plugins-good \
  gstreamer1-plugins-bad-free gstreamer1-plugins-ugly-free \
  ffmpeg-free gcc make rsync
```

Build and install:

```bash
git clone https://github.com/sidalikharef/tarjuman.git
cd tarjuman/linux
scripts/test.sh
scripts/build.sh
tar -xzf build/cicada-linux-*.tar.gz
cd cicada-linux
sh install.sh
~/.local/bin/cicada
```

The Linux app needs XWayland on GNOME for its tray icon and global shortcuts. Full details and troubleshooting are in [docs/development/FEDORA.md](docs/development/FEDORA.md).

## Build from source

| Platform | Command |
| --- | --- |
| macOS | `scripts/build.sh` then `open build/Cicada.app` |
| Linux | `linux/scripts/build.sh` |
| Windows | `windows/scripts/build.sh` on Windows |
| Android | Gradle build; see [android/README.md](android/README.md) |
| iOS | Xcode build; see [ios/README.md](ios/README.md) |

Run the shared unit tests with `scripts/test.sh`. Run Linux tests with `cd linux && scripts/test.sh`.

## Architecture

Tarjuman keeps the Cicada architecture: the macOS app is the reference, and the ports follow its prompts, record format and behaviour.

- **macOS**: Swift 6, SwiftUI + AppKit, Core Audio process tap, `SpeechAnalyzer`, Apple Translation, Core ML voiceprints.
- **Windows**: .NET 10, WPF code-only UI, WASAPI, no NuGet packages.
- **Linux**: Python 3, PyGObject/GTK 3, `libpulse-simple` through `ctypes`, GStreamer, AppIndicator.
- **Android**: Kotlin, foreground service, playback capture and microphone sources.
- **iOS**: SwiftUI, broadcast extension, Live Activity, on-device speech.
- **Server**: Cloudflare Worker, D1 and R2 for the site and shared meetings.
- **AI**: Ling, OpenRouter, ZenMux, OpenAI and custom OpenAI-compatible services, all through one client per platform.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full map, record format and extension points.

## Privacy

- API keys and share tokens live only in owner-readable files, never in preferences, logs or exports.
- On-device recognition paths are labelled as such. Cloud recognition sends audio to the configured service.
- Meeting records and audio stay on the device unless the user explicitly shares or exports them.
- The Mac notes window never takes focus and stays out of screen captures unless the user turns on sharing visibility.
- The BlackHole virtual microphone is downloaded from its official source and verified against a pinned SHA-256; it is not bundled.

## Development

```bash
scripts/test.sh                 # AGENTS.md check and unit tests
python3 scripts/lint.py         # lint
scripts/build.sh                # macOS dev build
RELEASE=1 scripts/build.sh      # macOS release build
scripts/package.sh              # macOS DMG, zip and checksums
```

Linux:

```bash
cd linux
scripts/test.sh
scripts/build.sh
scripts/smoke.sh
```

The website lives in `site/` and is built with `python3 scripts/site.py`. The Worker lives in `server/` and is tested with `node --test server/test/*.mjs` against `wrangler dev`.

## Contributing

Issues and pull requests are welcome. Keep changes small and verifiable, run the relevant tests, and preserve the shared record format. See [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

Product copy is Chinese and short. Other languages live in `Resources/{en,ja,ko}.lproj` and the platform equivalents. Add new strings in the Mac app first, then the ports.

## License and attribution

Tarjuman is licensed under [Apache-2.0](LICENSE) and is derived from [Cicada](https://github.com/wquguru/cicada) by wquguru and contributors. Upstream copyright notices remain in the source. See [ATTRIBUTION.md](ATTRIBUTION.md) and [NOTICE](NOTICE).

The BlackHole 2ch virtual microphone driver is GPL-licensed and is not bundled; it is downloaded and verified at install time. The bundled voiceprint model is WeSpeaker's ResNet34-LM trained on VoxCeleb (CC BY 4.0), converted for each platform.
