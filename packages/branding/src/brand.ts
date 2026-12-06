export const brand = {
  name: "Tarjuman",
  shortName: "Tarjuman",
  tagline: "Live transcription, translation, and AI notes",
  description:
    "An independently developed AI meeting assistant for live transcription, real-time translation, and meeting notes.",
  domain: "tarjumanhub.com",
  website: "https://tarjumanhub.com",
  contactEmail: "hello@tarjumanhub.com",
  status: "Public beta coming soon",
  colors: {
    background: "#10111B",
    sidebar: "#11121E",
    surface: "#191A2C",
    elevated: "#202136",
    border: "#25263B",
    primary: "#8B5CF6",
    primaryHover: "#7C3AED",
    accent: "#A78BFA",
    text: "#F5F5FA",
    mutedText: "#9696AE",
    recording: "#E45B70",
    success: "#34D399",
  },
} as const;

export type Brand = typeof brand;
