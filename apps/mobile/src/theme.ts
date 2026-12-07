import { brand } from "@tarjuman/branding";
import { useColorScheme } from "react-native";

export type Theme = {
  dark: boolean;
  background: string;
  surface: string;
  elevated: string;
  border: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  recording: string;
  success: string;
};

const c = brand.colors;

export const darkTheme: Theme = {
  dark: true,
  background: c.background,
  surface: c.surface,
  elevated: c.elevated,
  border: c.border,
  primary: c.primary,
  accent: c.accent,
  text: c.text,
  muted: c.mutedText,
  recording: c.recording,
  success: c.success,
};

export const lightTheme: Theme = {
  dark: false,
  background: "#F8FAFC",
  surface: "#FFFFFF",
  elevated: "#F1F5F9",
  border: "#E2E8F0",
  primary: c.primary,
  accent: "#7C3AED",
  text: "#0B1120",
  muted: "#5A5F6B",
  recording: c.recording,
  success: "#059669",
};

export function useTheme(): Theme {
  const scheme = useColorScheme();
  return scheme === "light" ? lightTheme : darkTheme;
}

export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
