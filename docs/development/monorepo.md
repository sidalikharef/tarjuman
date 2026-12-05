# Monorepo development

## Prerequisites

- Node.js + pnpm (`packageManager` pinned in root `package.json`)
- Python 3.12+ (Fedora system Python supported)
- Rust toolchain (for Tauri desktop)

## Root commands

```bash
pnpm install
pnpm dev
pnpm dev:desktop
pnpm dev:web
pnpm dev:engine
pnpm build
pnpm lint
pnpm typecheck
pnpm test
pnpm test:engine
```

## Notes

- Existing Linux GTK app remains runnable from `linux/` during migration.
- The Python engine wrapper reuses `linux/cicada/core`; do not duplicate core logic.
- Run `python3 -m unittest discover -s linux/tests` before/after engine changes.
