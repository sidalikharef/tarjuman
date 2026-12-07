import { create } from "zustand";
import type { Locale } from "@tarjuman/i18n";
import { normalizeLocale } from "@tarjuman/i18n";

type AppState = {
  theme: "light" | "dark" | "system";
  sidebarOpen: boolean;
  activeMeetingId?: string;
  locale: Locale;
  setTheme: (t: AppState["theme"]) => void;
  setSidebarOpen: (v: boolean) => void;
  setActiveMeetingId: (id?: string) => void;
  setLocale: (l: Locale) => void;
};

const key = "tarjuman.ui";
const saved = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
const initial = saved ? JSON.parse(saved) : {};

export const useAppStore = create<AppState>((set, get) => ({
  theme: initial.theme || "dark",
  sidebarOpen: initial.sidebarOpen ?? true,
  activeMeetingId: initial.activeMeetingId,
  locale: normalizeLocale(initial.locale || (typeof navigator !== "undefined" ? navigator.language : "en")),
  setTheme: (theme) => { set({ theme }); localStorage.setItem(key, JSON.stringify({ ...get(), theme })); },
  setSidebarOpen: (sidebarOpen) => { set({ sidebarOpen }); localStorage.setItem(key, JSON.stringify({ ...get(), sidebarOpen })); },
  setActiveMeetingId: (activeMeetingId) => { set({ activeMeetingId }); localStorage.setItem(key, JSON.stringify({ ...get(), activeMeetingId })); },
  setLocale: (locale) => { set({ locale: normalizeLocale(locale) }); localStorage.setItem(key, JSON.stringify({ ...get(), locale: normalizeLocale(locale) })); },
}));
