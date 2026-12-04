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
