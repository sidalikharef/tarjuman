# Desktop development and packaging

The desktop app is `apps/desktop`: a React frontend with a Tauri (Rust) shell that talks to the Python engine.

## Requirements

- Node 22, pnpm, Rust toolchain
- Linux: `webkit2gtk-4.1`, GTK 3, librsvg, appindicator
- Python engine environment under `linux/.venv-ai` for local AI

## Run

```bash
pnpm install
pnpm dev:desktop          # Tauri window
pnpm dev:desktop:browser  # frontend only
```

## Build

```bash
pnpm --filter @tarjuman/desktop build
pnpm --filter @tarjuman/desktop exec tauri build --bundles rpm
```

Bundle targets are configured in `apps/desktop/src-tauri/tauri.conf.json` (deb, rpm, appimage). `--bundles` narrows the output to what the machine can produce.

## Packaging notes

- The Tauri shell resolves the bundled engine resources first and falls back to the repository engine during development.
- The Python runtime and inference dependencies are not yet embedded; an installed app still needs a Python environment with the engine dependencies. This is the main remaining packaging limitation.
- AppImage and DEB output need `appimagetool` and `dpkg-deb`; RPM needs `rpmbuild`.
- Windows MSI/NSIS and macOS DMG are produced by their native CI runners; no signing certificates are available yet, so builds are unsigned development artifacts.

## Verify

```bash
cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml
pnpm --filter @tarjuman/desktop typecheck
```
