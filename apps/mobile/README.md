# Tarjuman Mobile

Expo / React Native app for Tarjuman on iOS and Android.

## Stack

- Expo SDK 58, React Native, TypeScript
- Expo Router (file-based navigation)
- Expo Audio for microphone recording and playback
- Expo SQLite for local meetings and the upload queue (localStorage fallback on web)
- Expo SecureStore for authentication tokens
- Expo Localization for English, French and Arabic (RTL)
- TanStack Query and Zustand
- Shared packages: `@tarjuman/sdk-js`, `@tarjuman/i18n`, `@tarjuman/branding`, `@tarjuman/types`

Styling uses the approved brand tokens in `src/theme.ts` with React Native `StyleSheet`.

## Run

```bash
pnpm install
pnpm dev:mobile
pnpm dev:mobile:android
pnpm dev:mobile:ios
```

Create a development build for native modules (Expo Go cannot load SQLite/SecureStore/Audio fully):

```bash
cd apps/mobile
pnpm exec expo run:android
```

## API URL

`EXPO_PUBLIC_API_URL` configures the API. Defaults:

- Android emulator: `http://10.0.2.2:8000`
- iOS simulator / web: `http://127.0.0.1:8000`
- Physical device: your computer's LAN address, e.g. `http://192.168.1.20:8000` (never `localhost`)

Copy `.env.example` to `.env` and adjust.

## Checks

```bash
pnpm --filter @tarjuman/mobile typecheck
pnpm --filter @tarjuman/mobile exec expo-doctor
pnpm --filter @tarjuman/mobile export
```

## Build

`eas.json` defines development, preview and production profiles. Local development does not need paid EAS services; `expo run:android` builds locally with the Android SDK.

## Features

- Welcome, onboarding, registration and login
- Home dashboard, meeting library, new meeting setup
- Microphone recording with pause/resume/stop and elapsed time
- Consent before a recording is uploaded to the AI service
- Offline recording saved to the device, upload queue with retry
- Transcript, translation and AI notes for server meetings
- Local playback of recordings
- Account, workspace, API connection and API key settings
- Language selection showing recognition/translation languages and installed models

The app uploads completed recordings; it does not stream audio live or run inference on the device.
