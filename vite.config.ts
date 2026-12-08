import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { fileURLToPath } from "node:url";
import { networkInterfaces } from "node:os";

/** This machine's Wi-Fi/LAN address, so the stage QR opened on localhost still points phones at the laptop. */
function lanAddress(): string {
  for (const list of Object.values(networkInterfaces())) {
    for (const a of list ?? []) if (a.family === "IPv4" && !a.internal) return a.address;
  }
  return "localhost";
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    // Phones reach the dev server through the LAN IP, or a temporary tunnel when PUBLIC_URL is set.
    allowedHosts: [".trycloudflare.com", ".loca.lt", ".ngrok-free.app"],
  },
  define: {
    __LAN_HOST__: JSON.stringify(lanAddress()),
    __PUBLIC_URL__: JSON.stringify(process.env.PUBLIC_URL ?? ""),
  },
  // Pre-bundle up front so the dev server never re-optimizes mid-demo (that caused a blank page once).
  optimizeDeps: {
    include: [
      "react", "react-dom/client", "react/jsx-dev-runtime", "motion/react", "uqr", "react-router-dom",
      "radix-ui", "lucide-react", "cmdk", "recharts", "sonner", "maplibre-gl", "class-variance-authority", "clsx", "tailwind-merge",
    ],
  },
});
