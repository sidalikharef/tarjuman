import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "wavesurfer.js": path.resolve(__dirname, "../../node_modules/.pnpm/wavesurfer.js@7.12.12/node_modules/wavesurfer.js/dist/wavesurfer.esm.js"),
    },
  },
  server: { port: 1420, strictPort: true },
  build: { target: "esnext" },
});
