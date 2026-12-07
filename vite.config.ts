import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
  server: { host: true },
  // Pre-bundle up front so the dev server never re-optimizes mid-demo (that caused a blank page once).
  optimizeDeps: { include: ["react", "react-dom/client", "react/jsx-dev-runtime", "motion/react", "uqr"] },
});
