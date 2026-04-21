import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // GitHub Pages project URL: https://<user>.github.io/<repo>/ — set VITE_BASE in CI (see .github/workflows).
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  // macOS often resolves `localhost` to IPv6 (::1). Binding only IPv4 breaks that.
  server: {
    host: true,
    port: 5173,
    strictPort: false,
  },
  preview: {
    host: true,
    port: 4173,
    strictPort: false,
  },
});
