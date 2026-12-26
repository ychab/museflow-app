import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter, tanstackRouterGenerator } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Spotify refuses `localhost` as a redirect, and the API only allows this origin (ADR 0006).
const origin = { host: "127.0.0.1", port: 3000, strictPort: true };

// Reads src/routes/ and writes routeTree.gen.ts. The full plugin also adds loading and live-reload code to each route:
// under test, it would count as ours, uncovered.
const routes = process.env.VITEST
  ? tanstackRouterGenerator({ target: "react" })
  : tanstackRouter({ target: "react", autoCodeSplitting: true });

if (!process.env.VITEST && !process.env.VITE_API_URL) {
  throw new Error("VITE_API_URL is not set: the app must know its API. The Makefile sets it for local use.");
}

export default defineConfig({
  plugins: [routes, react(), tailwindcss()],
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
    env: { VITE_API_URL: "http://api.test" },
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      // main.tsx only runs in a real browser: the end-to-end tests cover it (ticket 0008).
      exclude: ["src/**/*.gen.ts", "src/**/generated/**", "src/**/*.d.ts", "src/main.tsx"],
      reporter: ["text", "html"],
      thresholds: { 100: true },
    },
  },
});
