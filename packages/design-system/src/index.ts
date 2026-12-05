export const tokens = {
  color: {
    background: "#09090B",
    surface: "#18181B",
    border: "#27272A",
    primary: "#6366F1",
    foreground: "#FAFAFA",
    mutedForeground: "#A1A1AA",
    light: {
      background: "#FAFAFA",
      surface: "#FFFFFF",
      border: "#E4E4E7",
      primary: "#6366F1",
      foreground: "#09090B",
      mutedForeground: "#71717A",
    },
  },
  radius: {
    sm: "6px",
    md: "10px",
    lg: "14px",
  },
  font: {
    sans: "Geist, Inter, 'Noto Sans Arabic', 'Noto Sans CJK SC', system-ui, sans-serif",
    mono: "'Geist Mono', ui-monospace, SFMono-Regular, monospace",
  },
} as const;

export type ThemeMode = "dark" | "light" | "system";
