import type { MetadataRoute } from "next";
import { locales } from "@tarjuman/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tarjuman.sidalikharef.cc";
  const paths = ["", "/product", "/features", "/downloads", "/docs", "/roadmap", "/changelog", "/privacy", "/privacy-policy", "/community", "/about", "/contact", "/faq", "/terms", "/security", "/accessibility", "/languages", "/how-it-works", "/use-cases", "/developers", "/api", "/sdk", "/transcription", "/translation", "/notes", "/desktop", "/mobile", "/offline-ai"];
  return locales.flatMap((locale) =>
    paths.map((p) => ({
      url: `${base}/${locale}${p}`,
      lastModified: new Date(),
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${p}`])) },
    })),
  );
}
