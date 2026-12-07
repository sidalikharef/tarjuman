import type { MetadataRoute } from "next";
import { locales } from "@tarjuman/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tarjuman.sidalikharef.cc";
  const paths = ["", "/features", "/downloads", "/docs", "/roadmap", "/changelog", "/privacy", "/community"];
  return locales.flatMap((locale) =>
    paths.map((p) => ({
      url: `${base}/${locale}${p}`,
      lastModified: new Date(),
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${p}`])) },
    })),
  );
}
