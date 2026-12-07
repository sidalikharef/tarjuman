import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tarjuman.sidalikharef.cc";
  return ["", "/features", "/downloads", "/docs", "/changelog", "/roadmap", "/privacy", "/community"].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));
}
