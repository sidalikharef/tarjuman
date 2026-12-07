import { getLocales } from "expo-localization";
import { I18nManager } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { isRtlLocale, localeMeta, locales, normalizeLocale, type Locale } from "@tarjuman/i18n";
export { isRtlLocale };
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export type MobileLocale = Locale;
export const supportedLocales = locales;
export const mobileLocaleMeta = localeMeta;

import { mobileMessages as M } from "@tarjuman/i18n";
type Dict = Record<string, string>;

function detect(): Locale {
  const tag = getLocales()[0]?.languageTag ?? getLocales()[0]?.languageCode ?? "en";
  return normalizeLocale(tag);
}

const storage = createJSONStorage<{ locale: Locale }>(() => ({
  getItem: async (name) => (Platform.OS === "web" ? (typeof localStorage === "undefined" ? null : localStorage.getItem(name)) : SecureStore.getItemAsync(name)),
  setItem: async (name, value) => { if (Platform.OS === "web") { if (typeof localStorage !== "undefined") localStorage.setItem(name, value); } else await SecureStore.setItemAsync(name, value); },
  removeItem: async (name) => { if (Platform.OS === "web") { if (typeof localStorage !== "undefined") localStorage.removeItem(name); } else await SecureStore.deleteItemAsync(name); },
}));

export const useLocaleStore = create<{ locale: Locale; setLocale: (l: Locale) => void }>()(persist((set) => ({
  locale: detect(),
  setLocale: (locale) => {
    const rtl = isRtlLocale(locale);
    if (I18nManager.isRTL !== rtl) {
      I18nManager.allowRTL(rtl);
      I18nManager.forceRTL(rtl);
    }
    set({ locale });
  },
}), { name: "tarjuman.locale", storage, partialize: (s) => ({ locale: s.locale }) }));

export function tFor(locale: Locale, key: string): string {
  return M[locale]?.[key] ?? M.en[key] ?? key;
}

export function useI18n() {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const t = (key: string) => tFor(locale, key);
  return { locale, setLocale, t, rtl: isRtlLocale(locale), dir: (isRtlLocale(locale) ? "rtl" : "ltr") as "rtl" | "ltr" };
}

// legacy compatibility for files not yet migrated
export const locale: Locale = detect();
export const isRTL = isRtlLocale(locale);
export function t(key: string): string { return tFor(useLocaleStore.getState().locale, key); }
export const interfaceLanguages = supportedLocales.map((code) => ({ code, label: localeMeta[code].nativeName, rtl: isRtlLocale(code) }));
