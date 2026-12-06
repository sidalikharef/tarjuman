# Tarjuman Linux Functional Audit

Baseline: `bbb537b` (Phase 4.2 start), updated by continuation commit (see git log).  
Environment used for runtime checks: Fedora 45 Workstation, GNOME/Wayland, PipeWire, Python 3.15, repo at `~/projects/personal/tarjuman`.

Status legend: **WORKING** = verified in code + automated test and/or real runtime smoke. **PARTIAL** = core path exists but incomplete/not fully verified. **BROKEN** = known failing. **NOT IMPLEMENTED** = no real implementation. **UNVERIFIED** = code exists but not runtime-verified in this pass.

## Runtime verification performed in this pass

- `python3 -m unittest discover -s linux/tests` → **387 tests, OK (skipped=1)** (automated).
- `python3 -m py_compile` on changed Linux modules → OK.
- Real GTK app launch on Wayland (`PYTHONPATH=. timeout 15 python3 -m cicada.app`) → process stayed alive, no traceback (previous NameError regression was fixed). Automated smoke, not full UI interaction.
- Real Settings smoke via Gtk harness on display `:0`: open Settings, close, reopen → `settings-opened/settings-closed/settings-reopened/done` (real runtime). No screenshot captured (GNOME portal denied / grim unsupported).
- Did **not** complete full manual click-through for recording/playback/export/delete/restore/restart in this pass.

## Feature matrix

| Feature | Source / entry points | Status | Notes / defects | Provider dependency | Offline/cloud | Unit tests | Integration/runtime |
|---|---|---|---|---|---|---|---|
| App launch / GTK main window | `linux/cicada/app/main.py`, `records_window.py` | WORKING | Launches on Wayland/X11 fallback. GTK warnings from system theme/ayatana exist. | None | Local | Indirect | Real smoke launch passed |
| Settings window open/close/reopen | `settings_window.py`, `main.py.show_settings` | WORKING | Fixed `local_health` init order; fixed `Paths.configDir()` crash in model manager; fixed timer leak. | None/local model manager | Local | Regression added for model_manager path; GUI smoke | Real open/close/reopen passed |
| Localization / English fallback | `core/strings.py`, `linux/strings/*`, `Resources/*` | PARTIAL | Missing translations now fall back to English (not Chinese key) for non-Chinese locales. New workspace keys added en/fr/ar/it/zh-Hans/ja/ko. Not all legacy keys audited. | None | Local | Yes (`test_phase41_regressions`, existing strings tests) | Not visually audited per locale |
| Interface language setting | `settings_window.py`, `settings.py`, `strings.py` | PARTIAL | Independent setting exists (system/zh/en/fr/ar/it/ja/ko). Applied at load; full live-switch UX still limited. | None | Local | Settings tests | Not fully runtime-verified |
| Recognition/source language setting | `settings.py`, `listen.py`, `settings_window.py` | PARTIAL | `sourceLanguage` persisted; listen uses manual source as hint. Auto-detect remains default. Per-meeting override stored. | STT provider/model | Depends on provider | Store/settings tests | Not runtime-verified with real audio |
| Translation target language | `settings.py`, `listen.py`, `translator.py` | PARTIAL | Existing pipeline uses target dynamically; new settings UI exposes it. | Translation provider / Google/local MT | Cloud/local/hybrid | Existing translator tests | Prior manual use reported working; not re-verified this pass |
| Summary/notes language | `settings.py`, `listen.py`, `notes.py` | PARTIAL | Setting and per-meeting override stored; notes language resolution updated. | Notes provider | Depends on provider | Settings tests | Not runtime-verified |
| New Meeting dialog | `records_window.py._new_meeting` | PARTIAL | Now opens config dialog (title/desc/source/target/summary/audio source/mic/record). Cancel creates no record. Create creates draft; Start now starts listening with selected session. | Audio/provider for start | Local/UI | No GTK integration test yet | Code compiled; not click-verified |
| Start listening / recording | `main.py.start_listening`, `listen.py.start`, `capture.py`, `media.py` | PARTIAL | Existing capture pipeline reused. `listen.start` accepts `session_id` to avoid duplicate session. Still needs full runtime lifecycle verification. | PipeWire/Pulse, STT provider | Local capture + provider | Existing listen/tests | Prior manual report said recognition/translation worked; not re-verified after this change |
| Pause/resume meeting | `listen.py.pause/resume/toggle_pause`, `main.py.toggle_pause`, `records_window.py` | PARTIAL | Engine pauses by draining audio without feeding segmenter/recorder; session state set to paused/recording; UI shows Pause/Resume. Not verified with real live audio capture. | None | Local | Yes (state transition test) | No real audio runtime test |
| Stop/end meeting | `main.py.stop_listening`, `listen.py.stop`, `session_store.end` | PARTIAL | Exists. Needs verification that selected prepared session finalizes correctly and no duplicate/orphan. | None | Local | Existing tests | Not runtime-verified |
| Meeting lifecycle state machine | `models.py`, `session_store.py`, `listen.py`, `main.py` | PARTIAL | Explicit `state` field added (draft/recording/paused/processing/completed/interrupted/failed) with backward-compatible inference for legacy records. Drafts no longer represented by endedAt==startedAt. begin=create RECORDING, create=create DRAFT, end=COMPLETED, recovery marks interrupted. Pause/resume methods added to ListenEngine; UI pause/resume button added. Still missing full controller class, processing/failed transitions, and GUI integration proof. | None | Local | Yes (lifecycle tests) | Unit-tested; no full GUI run |
| Prevent duplicate active sessions | `listen.py`, `main.py`, UI | PARTIAL | Listen refuses if already listening; New Meeting warns if already in progress. Needs integration test. | None | Local | No | No |
| Meeting list/navigation | `records_window.py` | PARTIAL | Sidebar nav Overview/Live/All/Favorites/Folders/Trash/Settings works in code; overview dashboard shows real counts/recent meetings. | None | Local | No GTK test | Runtime smoke only |
| Meeting detail workspace | `records_window.py` | PARTIAL | Tabbed workspace added (Transcript/Translation/AI Notes/Participants/Files & Exports) plus meeting toolbar (start/pause/end, mic/system source toggles, source selector, overlay button, status/timer/provider). Still needs richer per-tab editing, live waveform, and full device control. | None | Local | GTK integration smoke | Runtime smoke + GTK widget test |
| Transcript editing | `records_window.py`, `session_store.py` | PARTIAL | Original/translation edit and segment delete available in editor; timestamps preserved by store update. | None | Local | Store tests | Not UI-click verified |
| Notes editing | `records_window.py`, `session_store.py` | PARTIAL | Summary edit dialog added. Structured topics/todos/terms editor not implemented. | None | Local | Store tests | Not UI-click verified |
| Favorites/folders/tags/trash | `session_store.py`, `records_window.py` | WORKING (core) / PARTIAL (UI) | CRUD/search/filter/recover logic implemented and tested. Folder management is menu/dialog based, not drag-drop. | None | Local | Yes (`test_meeting_workspace.py`) | No full GUI pass |
| Export formats | `core/export_service.py`, `records_window.py` | PARTIAL | Markdown/TXT/JSON/CSV/SRT/VTT/DOCX/PDF/audio export implemented. PDF is minimal dependency-free (not full Unicode/Arabic shaping). DOCX simple. Files generated in tests. | None | Local | Yes | No manual open-in-app verification |
| Audio playback | `records_window.py`, `media.py` | PARTIAL | Playback UI exists; fixed meter/play-bars collision crash. Not runtime-verified with real recording in this pass. | GStreamer/media stack | Local | No | No |
| Floating overlay | `notes_window.py` | UNVERIFIED | Existing Cicada overlay preserved; not modified/audited deeply this pass. | None | Local | Existing tests | No |
| AI provider diagnostics | `settings_window.py`, `ling.py` | PARTIAL | Provider/mode shown in New Meeting dialog and settings has AI section; no dedicated diagnostics panel. | Provider APIs | Cloud/local/hybrid | Some | No |
| Local AI model management | `model_manager.py`, `local_ai.py` | PARTIAL | Existing model manager UI; fixed config path crash. Download/install/runtime not fully validated. | HuggingFace/local models | Local | Path regression test | No real download/runtime test |
| Data persistence/migration | `session_store.py`, `models.py` | WORKING (core) | Legacy records round-trip preserved (new fields omitted when default). Interrupted-session recovery added. | None | Local | Existing + new tests | No restart GUI test |

## Known critical gaps (next)

1. No explicit pause/resume state machine and no recording-session controller separate from UI.
2. New Meeting "Create draft" creates a record; lifecycle should be clearer (draft vs active vs completed) and visible in UI.
3. Meeting detail is not a full tabbed workspace (Transcript/Translation/AI Notes/Participants/Files).
4. GTK integration harness exists (`linux/tests/test_gtk_integration.py`, temp CICADA_HOME, real GTK window) but covers limited flows (build/render, draft state, trash/restore, duplicate, export, persistence). Still missing full modal-click/audio/playback/restart assertions.
5. PDF export is not Unicode-safe for Arabic/CJK; needs proper rendering engine/strategy.
6. Per-meeting language overrides are stored but not fully enforced across all provider requests/local inference paths.
7. Playback, microphone selection, system audio selection, and live recording were not end-to-end revalidated after changes.
8. Overview/folder UX needs more polish (icons, counts by state, clearer active meeting card).

## Commands used

```bash
python3 -m unittest discover -s linux/tests
python3 -m py_compile linux/cicada/core/models.py linux/cicada/core/session_store.py linux/cicada/core/settings.py linux/cicada/core/language_caps.py linux/cicada/core/export_service.py linux/cicada/app/ui.py linux/cicada/app/main.py linux/cicada/app/records_window.py linux/cicada/app/settings_window.py linux/cicada/core/strings.py linux/cicada/core/listen.py
cd linux && PYTHONPATH=. DISPLAY=:0 timeout 20 python3 - <<'PY' ... Gtk smoke harness ... PY
cd linux && PYTHONPATH=. timeout 15 python3 -m cicada.app  # real launch smoke
```

## Phase 5.3 real engine increment (this pass)

- **Verified**: `pnpm --filter @tarjuman/desktop typecheck` PASS; `pnpm --filter @tarjuman/desktop build` PASS; `pnpm --filter @tarjuman/web typecheck` PASS; `pnpm --filter @tarjuman/web build` PASS; `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml` PASS (2 tests); `python3 -m py_compile` on changed engine modules PASS; `PYTHONPATH=apps/engine/src:linux python3 -m pytest -q apps/engine/tests/test_engine_contract.py` PASS (1 test); full `python3 -m pytest -q` PASS (`399 passed, 74 warnings`).
- **Real engine smoke (local, JSON-RPC, isolated CICADA_HOME)**: `engine.health` OK; `audio.devices` returned real PipeWire/Pulse devices (2 microphones, 2 system-audio monitors). `meetings.create -> meetings.start(sourceKind=file, deterministic WAV) -> auto-finalize` produced real transcript + translation, real `audio.level`/`meeting.duration`/`meeting.state`/`recording.finalized` events, saved `system.m4a`, no duplicate meeting created.
- **Real local AI path**: local Whisper STT and local Marian translation executed through Linux AI venv worker (`en -> it` returned `Ciao, come stai?`; file-run transcript translated to Italian). This is actual local inference, not mock data.
- **Lifecycle/error checks (isolated)**: pause/resume RPC path works on active session; missing audio file returns `FileNotFoundError` (no fake success); after source error/start failure session remains recoverable and next meeting can start; interrupted recording is recovered as `interrupted` on next engine init; microphone capture smoke started and stopped cleanly (`hasAudio=True`, duration recorded).
- **Native desktop smoke**: `timeout 45 pnpm dev:desktop` launched Vite + Tauri + Python sidecar (`python3 -m tarjuman_engine.main`) and window process started; no interactive GUI assertions captured in this non-interactive run.
- **Still unverified/partial**: real interactive Tauri GUI flow (create/start/speak/see live transcript/stop in window), system-audio loopback capture in a live session, WaveSurfer playback/seek sync, full notes generation UI, exports via native dialog/PDF Unicode, packaging, i18n/RTL/mobile polish, and full 20-point manual checklist.

## Phase 5 migration audit (started)

| Area | Status | Notes | Verification |
|------|--------|-------|--------------|
| Monorepo scaffold (M1) | PARTIAL | Turborepo/pnpm workspace, shared packages, desktop/web/engine skeletons created on `feat/modern-monorepo`. JS deps not installed/built in this run. | File/manifest inspection |
| Headless engine JSON-RPC (M2 foundation) | PARTIAL | `apps/engine` wraps existing `linux/cicada/core` via newline-delimited JSON-RPC over stdio. Supports health, meeting list/get/create/set_state/trash/restore/export. No live audio/STT/translation sidecar wiring yet. | `python3 -m unittest discover -s apps/engine/tests` (1 pass) |
| Existing Linux GTK app | WORKING (baseline preserved) | No GTK/core behavior removal; core reused by engine wrapper. | `python3 -m unittest discover -s linux/tests` (393 pass, 1 skipped) |
| Tauri desktop connected to engine | NOT IMPLEMENTED | Shell only; no IPC bridge/UI data wiring. | None |
| Next.js website | NOT IMPLEMENTED | Route/content scaffold only; no production build verification. | None |
| Data migration | NOT IMPLEMENTED | No storage migration performed; engine uses existing Paths/CICADA_HOME. | None |
