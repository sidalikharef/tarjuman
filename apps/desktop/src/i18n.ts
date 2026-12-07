import { createContext, useContext } from "react";
import { desktopMessages, isRtlLocale, localeMeta, locales, normalizeLocale, type Locale } from "@tarjuman/i18n";

export type DesktopLocale = Locale;
export const desktopLocales = locales;
export const desktopLocaleMeta = localeMeta;
export const desktopIsRtl = isRtlLocale;
export const normalizeDesktopLocale = normalizeLocale;

const messages = desktopMessages;

export function useDesktopI18n(locale: Locale) {
  const t = (key: string) => messages[locale]?.[key] ?? messages.en[key] ?? key;
  return { t, locale, dir: (isRtlLocale(locale) ? "rtl" : "ltr") as "rtl" | "ltr", rtl: isRtlLocale(locale) };
}

export const LocaleContext = createContext<{ locale: Locale; t: (k: string) => string; dir: "ltr" | "rtl"; rtl: boolean }>({ locale: "en", t: (k) => k, dir: "ltr", rtl: false });
export function useT() { return useContext(LocaleContext); }
