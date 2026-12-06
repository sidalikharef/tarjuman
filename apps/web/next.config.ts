import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@tarjuman/design-system", "@tarjuman/i18n", "@tarjuman/ui", "@tarjuman/icons"],
};

export default nextConfig;
