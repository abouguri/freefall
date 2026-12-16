import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Tauri loads the dev server from devUrl in src-tauri/tauri.conf.json, so the
// port is fixed and the server listens on loopback only.
export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    watch: { ignored: ["**/src-tauri/**"] },
  },
  build: {
    // WebView2 (Chromium) on Windows, WebKitGTK on Linux.
    target: ["chrome105", "safari15"],
  },
});
