# Tarjuman Roadmap

This roadmap tracks the Fedora/Linux-first fork of Cicada into Tarjuman (ترجمان), an open-source multilingual AI meeting assistant. It favors working, testable increments over broad rewrites.

## Phase 6 - Monorepo platform

- API: FastAPI service with PostgreSQL, Redis, S3-compatible storage, JWT auth and Celery jobs.
- Mobile: Expo app in `apps/mobile` with recording, offline queue and meeting library.
- Web and desktop: Next.js site and Tauri desktop in the same pnpm/Turborepo workspace.
- CI: monorepo workflow for web, mobile, API, engine and Docker builds.

## Completed foundation

- Phase 0: fork, rebrand baseline, compatibility IDs preserved.
- Phase 1: Linux GTK app, PipeWire/Pulse capture, STT/translation/notes pipeline, local packaging.
- Phase 2: provider abstraction (Ling/cloud/local/hybrid), local model plumbing, settings persistence.
- Phase 3 baseline: recording/export helpers, share/import plumbing, transcript search, vocabulary/fixes, speaker tagging.

## Phase 4.1 - Runtime regression fixes (in progress)

- Fix Settings initialization crash and async refresh lifecycle.
- Fix localization fallback (missing translations fall back to English, not Chinese keys).
- Fix empty-state logic (no meetings/favorites/folders/trash vs real search no-results).
- Improve workspace navigation/overview and meeting management UI.
- Fix playback meter/bars widget lifecycle regressions.

## Phase 4A - Language customization (in progress)

- Independent source, translation, interface, and meeting-summary language settings.
- Automatic language detection plus manual source-language override.
- Multilingual conversation support with per-meeting language overrides.
- Priority languages: Arabic, English, French, Italian, Chinese.
- Algerian Darija exposed as experimental only where provider/runtime support exists.
- Language changes during active meetings without restarting the session.
- Provider-specific capability reporting (no false offline/unsupported claims).
- RTL/bidi-safe rendering for Arabic/Darija in transcript and notes views.

## Phase 4B - Desktop UI redesign (in progress)

- Professional meeting workspace with sidebar navigation.
- Sections: Overview, Live Meeting, All Meetings, Favorites, Folders, Trash, Settings.
- Clear New Meeting action and modern dark/light themes.
- Meeting detail workspace: Transcript, Translation, AI Notes, Participants, Files.
- Recording controls, elapsed time, microphone/system-audio selection, device refresh.
- Floating translation overlay preserved.
- Responsive layouts, keyboard navigation, empty/loading/error states.
- Remove remaining user-facing Cicada branding while keeping internal compatibility IDs.

## Phase 4C - Meeting management (in progress)

- Persistent meeting CRUD, rename, description, duplicate.
- Edit original/translated transcripts and AI notes; edit/delete segments.
- Preserve timestamps and original recognition data when editing.
- Live autosave and interrupted-session recovery.
- Favorites, tags, folders, search, trash/restore/permanent delete.
- Backward-compatible storage migrations; no data loss on crashes/edits.

## Phase 4D - Export and portability (planned)

- Unified export service for PDF, DOCX, Markdown, TXT, JSON, CSV, SRT, VTT, audio.
- Export snapshots of active meetings without stopping recording.
- Locale-safe filenames and RTL-aware formatted exports.
- Document format limits and verify generated files.

## Phase 5 - Intelligence and assistant features (planned)

- Improved multilingual summaries/action items/key points.
- Meeting Q&A/chat over transcript/notes with citations to segments.
- Optional mind-map/topic graph and vocabulary packs.
- Provider capability matrix and graceful fallbacks.

## Phase 6 - Platform and release hardening (planned)

- Flatpak/runtime packaging, broader Fedora/GNOME validation.
- Accessibility audit, performance profiling, privacy controls.
- Migration tools from Cicada data, release CI, docs/screenshots.

## Verification standard

- Run `python3 -m unittest discover -s linux/tests` before/after changes.
- Add unit tests for every new data model/store/export behavior.
- Smoke-test the GTK app on Fedora/Wayland (or XWayland fallback) and capture screenshots.
- Do not claim unsupported languages/providers/offline modes as available.

## Phase 5 (Migration) - Modern monorepo / Tauri desktop / web (in progress, `feat/modern-monorepo`)

- [x] M1 scaffold: Turborepo + pnpm workspace, shared TS config/types/design-system/i18n/icons/ui/engine-client packages, desktop/web/engine app skeletons.
- [x] M2 foundation: headless Python engine JSON-RPC sidecar wrapper over existing `linux/cicada/core` (health + meeting CRUD/export contract), engine contract tests.
- [x] Web: localized 5-locale website deployed (`tarjuman-web:aa0b01b`) with staged deploy verification/rollback script.
- [x] Shared i18n: desktop/mobile 5-locale catalogs + persistence/selection wiring; automated translation/web locale checks added.
- [ ] M2 complete: sidecar lifecycle, full meeting controller API, real-time STT/translation/notes/audio events, provider/model/settings APIs.
- [ ] M3: desktop shell connected to real engine data (overview/library/navigation).
- [ ] M4: live meeting + details workflows connected to engine.
- [ ] M5: settings/model management/overlay/exports.
- [ ] M6: marketing website content + deployment config.
- [ ] M7: e2e tests, packaging, migration verification, parity gate before merge to `main`.
