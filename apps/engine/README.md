# Tarjuman Engine

Headless Python engine for Tarjuman desktop sidecar.

- Transport: newline-delimited JSON-RPC 2.0 over stdin/stdout (supervised sidecar).
- State/events: emits JSON event objects on stdout with `type` and `payload`.
- Reuses existing `linux/cicada/core` logic via a local import path (no GTK).

## Run

```bash
python3 apps/engine/src/tarjuman_engine/main.py
```

## Methods (M2 foundation)

- `engine.health`
- `meetings.list`
- `meetings.get` `{ "id": "..." }`
- `meetings.create` `{ "title"?, "description"? }`
- `meetings.set_state` `{ "id": "...", "state": "draft|..." }`
- `meetings.trash` `{ "id": "..." }`
- `meetings.restore` `{ "id": "..." }`
- `meetings.export` `{ "id": "...", "format": "markdown|txt|json|csv|srt|vtt|docx|pdf", "path": "..." }`

Audio capture/transcription wiring is connected through the existing core services in later milestones.
