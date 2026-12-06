import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../.."),
  transpilePackages: ["@tarjuman/design-system", "@tarjuman/i18n", "@tarjuman/ui", "@tarjuman/icons"],
  outputFileTracingExcludes: {
    "*": [
      "./linux/.venv-ai/**",
      "./linux/.flatpak-builder/**",
      "./linux/build/**",
      "./linux/builddir/**",
      "./linux/repo/**",
      "./linux/flatpak-build/**",
      "./apps/desktop/src-tauri/target/**",
      "./.git/**",
    ],
  },
};

export default nextConfig;
