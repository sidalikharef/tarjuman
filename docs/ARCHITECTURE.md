# Tarjuman Architecture (Phase 5 migration)

## Status

Phase 5 has started on branch `feat/modern-monorepo` (from `main` @ `e9681da`). The existing Linux GTK app remains in place and functional; it is not moved or removed.

## Monorepo layout

- `apps/desktop` — Tauri 2 + React + Vite + TypeScript desktop shell (scaffold).
- `apps/web` — Next.js marketing site for `tarjumanhub.com` (scaffold).
- `apps/engine` — Headless Python engine wrapper; supervised JSON-RPC over stdin/stdout.
- `packages/types` — Shared engine/meeting/event contracts.
- `packages/engine-client` — Typed client/transport helpers for JSON-RPC.
- `packages/design-system` — Shared design tokens.
- `packages/i18n` — Locale resources (en/fr/ar/it/zh-Hans starter).
- `packages/ui` — Shared UI component package (placeholder).
- `packages/icons` — Icon name contract (Lucide used by apps).
- `packages/eslint-config`, `packages/typescript-config` — shared tooling config.
- `linux/` — Existing Linux GTK app and Python core (preserved).
- `mac/`, `windows/`, `android/`, `ios/` — existing native apps (preserved, untouched).

## Engine boundary

The Python engine reuses `linux/cicada/core` (SessionStore, models, export_service, providers, listen/local_ai pipeline) without GTK imports.

Transport (M2 foundation):
- Newline-delimited JSON-RPC 2.0 requests on stdin.
- JSON-RPC responses on stdout with matching `id`.
- Async/event messages on stdout as `{ "type": "...", "payload": { ... } }` (no `id`).

Implemented methods (M2 foundation):
- `engine.health`
- `meetings.list` (`includeDeleted?`)
- `meetings.get` (`id`)
- `meetings.create` (`title?`, `description?`)
- `meetings.set_state` (`id`, `state`)
- `meetings.trash` (`id`)
- `meetings.restore` (`id`)
- `meetings.export` (`id`, `format`, `path`)

Planned next methods:
- `meeting.start/pause/resume/stop`
- `settings.get/update`
- `models.list/download`
- `providers.status`
- audio device enumeration/selection
- real-time transcript/translation/audio-level/notes events from active capture pipeline

## Security model (planned/enforced)

- Engine runs as supervised local sidecar (no network listener by default).
- If HTTP/WS is ever used: loopback only, per-launch auth token, request validation, restricted origins.
- No privileged unauthenticated service.
- No credentials in frontend state/logs/localStorage.

## Data/storage

- Existing `CICADA_HOME`/XDG paths remain supported through `linux/cicada/core/support.Paths`.
- No migration/destructive move in M1/M2; engine reads existing store.
- Future migrations must be versioned, reversible, and protect recordings/settings.

## Verification

- Existing Linux baseline: `python3 -m unittest discover -s linux/tests` (393 passed, 1 skipped at M1/M2 start).
- Engine contract: `python3 -m unittest discover -s apps/engine/tests`.
