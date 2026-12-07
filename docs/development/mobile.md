# Mobile development

The Expo app lives in `apps/mobile` and shares `@tarjuman/sdk-js`, `@tarjuman/i18n`, `@tarjuman/branding` and `@tarjuman/types` through the pnpm workspace.

## Requirements

- Node 22 and pnpm
- Android SDK for `expo run:android`, Xcode for iOS
- No EAS account for local development

## Run

```bash
pnpm install
pnpm dev:mobile            # Expo dev server
pnpm dev:mobile:android    # Android
pnpm dev:mobile:ios        # iOS
```

Native modules (SQLite, SecureStore, Audio) need a development build: `cd apps/mobile && pnpm exec expo run:android`.

## API URL

Set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env`:

| Target | URL |
| --- | --- |
| Android emulator | `http://10.0.2.2:8000` |
| iOS simulator / web | `http://127.0.0.1:8000` |
| Physical device | `http://<your-lan-ip>:8000` |

Never use `localhost` from a physical device.

## Checks

```bash
pnpm --filter @tarjuman/mobile typecheck
cd apps/mobile && pnpm dlx expo-doctor
pnpm --filter @tarjuman/mobile export
```

## Build

`eas.json` has development, preview and production profiles. `expo run:android` builds locally with the Android SDK without paid EAS services.

## Limits

The app uploads completed recordings for transcription, translation and notes. It does not stream audio live and does not run inference on the device.
