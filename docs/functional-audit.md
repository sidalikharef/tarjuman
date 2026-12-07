# Functional Audit (feat/modern-monorepo)

## Scope checked in this pass

- Website localization routes/content (`apps/web`, deployed image `tarjuman-web:aa0b01b`).
- Desktop Tauri/React i18n wiring and key screens (`apps/desktop`).
- Expo mobile i18n wiring and key screens (`apps/mobile`).
- Translation/message parity checks (`scripts/check-translations.mjs`).
- Web locale HTML checks (`scripts/check-web-i18n.mjs`).

## Verified

- Web deployed image on `sid-home`: `tarjuman-web:aa0b01b` healthy; `/api/health` OK; locale routes `/en /fr /ar /it /zh-cn` and sampled deep routes return 200.
- Web locale checks (local tunnel to deployed server): `node scripts/check-web-i18n.mjs` passed (lang/dir/hreflang/canonical/root redirect/coming-soon marker checks).
- Desktop: `pnpm --filter @tarjuman/desktop typecheck` passed; `pnpm --filter @tarjuman/desktop build` passed; `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml` passed (2 tests).
- Mobile: `pnpm --filter @tarjuman/mobile typecheck` passed; `expo export --platform web --output-dir /tmp/tarjuman-mobile-export --clear` passed; Expo Doctor 20/20 checks passed.
- Mobile manifest regression (dynamic free port, clean env): iOS manifest 200 / bundle 200 (15,275,346 bytes), Android manifest 200 / bundle 200 (15,262,734 bytes), no `ERR_INVALID_ARG_TYPE` / path-type error observed.
- Translation check: `node scripts/check-translations.mjs` passed (5 locale blocks present; desktop/mobile key parity; no missing locale keys; targeted hardcoded-string scan clean for selected files; web locale sections present).

## Localization coverage (honest)

- Desktop: shared 5-locale catalog in `packages/i18n/src/messages.ts` consumed by `apps/desktop/src/i18n.ts`; locale persisted in desktop UI store; `html lang/dir` set from selected locale; Settings has interface-language selector. Main navigation/overview/meetings/new meeting/live/settings/meeting detail controls/status/notes/audio labels localized. Not a full proof of zero remaining hardcoded strings outside scanned paths.
- Mobile: shared 5-locale catalog in `packages/i18n/src/messages.ts` consumed by `apps/mobile/src/i18n.ts`; system locale detection + persisted manual selection; RTL toggled via `I18nManager` on locale change. Settings/language/auth/home/record/meetings/recordings/meeting screens use `useI18n()`. Not a full proof of zero remaining hardcoded strings outside scanned paths.
- Web: localized locale routes/content for `en/fr/ar/it/zh-CN` already deployed (`aa0b01b`).

## Screenshots

Actual home-page screenshots copied to `docs/screenshots/web/`:
- `home-en-desktop.png`, `home-en-mobile.png`
- `home-fr-desktop.png`, `home-fr-mobile.png`
- `home-ar-desktop.png`, `home-ar-mobile.png`
- `home-it-desktop.png`, `home-it-mobile.png`
- `home-zh-cn-desktop.png`, `home-zh-cn-mobile.png`

## Remaining limitations

- No full automated Playwright test suite was added (only scripted checks + headless Chrome screenshots).
- Translation check is heuristic/static (parity + selected hardcoded-string patterns), not proof of perfect UX copy quality.
- Mobile manifest check was validated by a dynamic-port script; the old fixed-port manifest command can fail when port 18082 is already occupied.
- Desktop/mobile were not manually QA'd on real devices/emulators in this pass; RTL waveform/timestamp behavior was code-checked for LTR-safe technical controls but not visually validated end-to-end on-device.
- Public DNS resolution from this execution environment may be limited; server-side and SSH-tunnel checks were used.
