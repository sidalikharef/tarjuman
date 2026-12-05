import { create } from "zustand";

type AppState = {
  theme: "light" | "dark" | "system";
  sidebarOpen: boolean;
  activeMeetingId?: string;
  setTheme: (t: AppState["theme"]) => void;
  setSidebarOpen: (v: boolean) => void;
  setActiveMeetingId: (id?: string) => void;
};

const key = "tarjuman.ui";
const saved = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
const initial = saved ? JSON.parse(saved) : {};

export const useAppStore = create<AppState>((set, get) => ({
  theme: initial.theme || "dark",
  sidebarOpen: initial.sidebarOpen ?? true,
  activeMeetingId: initial.activeMeetingId,
  setTheme: (theme) => { set({ theme }); localStorage.setItem(key, JSON.stringify({ ...get(), theme })); },
  setSidebarOpen: (sidebarOpen) => { set({ sidebarOpen }); localStorage.setItem(key, JSON.stringify({ ...get(), sidebarOpen })); },
  setActiveMeetingId: (activeMeetingId) => { set({ activeMeetingId }); localStorage.setItem(key, JSON.stringify({ ...get(), activeMeetingId })); },
}));
