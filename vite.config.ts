import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Spotify refuses `localhost` as a redirect, and the API only allows this origin (ADR 0006).
const origin = { host: "127.0.0.1", port: 3000, strictPort: true };

export default defineConfig({
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: true }), react(), tailwindcss()],
  server: origin,
  preview: origin,
  build: {
    // No asset turned into a `data:` URL: the CSP only allows files from the app's own origin (ADR 0006).
    assetsInlineLimit: 0,
  },
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/unit/setup.ts"],
    restoreMocks: true,
  },
});
