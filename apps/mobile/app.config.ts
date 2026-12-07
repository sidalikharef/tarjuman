import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Tarjuman",
  slug: "tarjuman",
  version: "0.1.0",
  orientation: "portrait",
  scheme: "tarjuman",
  userInterfaceStyle: "automatic",
  icon: "./assets/icon.png",
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.tarjuman.app",
    infoPlist: {
      NSMicrophoneUsageDescription:
        "Tarjuman records meetings so it can transcribe and translate them.",
    },
  },
  android: {
    package: "com.tarjuman.app",
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#10111B",
    },
    permissions: ["RECORD_AUDIO"],
  },
  web: {
    bundler: "metro",
    output: "single",
    favicon: "./assets/icon.png",
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    "expo-sqlite",
    "expo-localization",
    [
      "expo-audio",
      {
        microphonePermission:
          "Tarjuman records meetings so it can transcribe and translate them.",
      },
    ],
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        backgroundColor: "#10111B",
        imageWidth: 160,
      },
    ],
  ],
  extra: {
    ...(process.env.EXPO_PUBLIC_API_URL
      ? { apiUrl: process.env.EXPO_PUBLIC_API_URL }
      : {}),
    eas: {
      ...(process.env.EAS_PROJECT_ID
        ? { projectId: process.env.EAS_PROJECT_ID }
        : {}),
    },
  },
};

export default config;
