import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@tarjuman/design-system", "@tarjuman/i18n"],
};

export default nextConfig;
