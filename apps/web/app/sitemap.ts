import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://tarjumanhub.com";
  return ["", "/features", "/downloads", "/docs", "/changelog", "/roadmap", "/privacy", "/community"].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
  }));
}
