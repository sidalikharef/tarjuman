# Identity migration

Tarjuman currently preserves Cicada compatibility identifiers to avoid breaking upgrades, data, and automation. This document defines the eventual migration.

## Current compatibility identifiers (keep for now)

| Area | Current value | Risk if changed now |
|---|---|---|
| Bundle/app IDs | `com.wquguru.cicada`, `com.indaloop.cicada*` | Breaks updates, permissions, keychain/data association, OS registration |
| Executable/binary names | `Cicada`, `cicada`, `Cicada.exe` | Breaks scripts, packaging, launchers, updater/installers |
| Config/data dirs | `CICADA_HOME`, `CICADA_DEV`, XDG `cicada*` dirs | User data/settings loss or split-brain profiles |
| Desktop entry/id | `com.wquguru.cicada.desktop`, icon key `cicada` | Breaks desktop integration/autostart/icon caches |
| Windows install paths | `%LocalAppData%\Cicada`, uninstall key | Breaks upgrades/uninstall/shortcuts |
| Release artifacts | `Cicada-<version>-*.dmg/zip/exe/tar.gz/apk` | Breaks updater/feed, scripts, docs |
| Env vars | `CICADA_*` | Breaks automation/tests |
| Share/API headers/paths | `X-Cicada-Client`, existing server routes | Breaks old clients/server compatibility |
| Record format | existing `session.json`/field semantics | Data loss/incompatibility |

## Target namespace

- Product: `Tarjuman`
- Domain: `tarjumanhub.com`
- Proposed package namespace: `com.tarjumanhub.tarjuman`
- Proposed service hosts: `api.tarjumanhub.com`, `share.tarjumanhub.com`

## Migration requirements

1. **Data migration**: read old Cicada dirs/keys first, write new Tarjuman dirs/keys, one-way copy with marker.
2. **Dual identifiers**: accept old bundle IDs/env vars/headers during transition; emit new ones.
3. **Updater bridge**: updater must understand old and new artifact names/feed locations before rename.
4. **Packaging**: provide upgrade path from old package IDs/names; uninstall old desktop entries only after migration.
5. **Windows**: migrate `%LocalAppData%\Cicada` data, Start Menu shortcut, uninstall key; keep old uninstaller cleanup.
6. **Linux**: migrate `~/.local/lib/cicada`, XDG dirs, desktop/autostart files; keep command alias.
7. **Server**: keep old share paths/headers alive until all supported clients migrated.
8. **Docs/release scripts**: update `scripts/release*.sh`, workflow artifact names, checksums, site download links in one release.

## Not yet

Do not rename persistent identifiers until migration code, tests, and rollback instructions exist.
