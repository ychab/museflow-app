import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter, tanstackRouterGenerator } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { countCoverage } from "./coverage.config.ts";
import { securityHeaders } from "./headers.config.ts";

// Spotify refuses `localhost` as a redirect, and the API only allows this origin (ADR 0006).
const origin = { host: "127.0.0.1", port: 3000, strictPort: true };

const underTest = process.env.VITEST === "true";

// Reads src/routes/ and writes routeTree.gen.ts. The full plugin also adds loading and live-reload code to each route:
// under test, it would count as ours, uncovered.
const routes = underTest
  ? tanstackRouterGenerator({ target: "react" })
  : tanstackRouter({ target: "react", autoCodeSplitting: true });

const apiUrl = underTest ? "http://api.test" : process.env.VITE_API_URL;
if (!apiUrl) {
  throw new Error("VITE_API_URL is not set: the app must know its API. The Makefile sets it for local use.");
}

export default defineConfig(({ mode }) => ({
  plugins: [
    underTest && countCoverage(),
    mode === "e2e" && countCoverage({ baseline: "e2e-baseline" }),
    routes,
    react(),
    tailwindcss(),
  ],
  server: origin,
  preview: { ...origin, headers: securityHeaders(apiUrl) },
  build: {
    // Never in dist/: the instrumented build must not be deployed by mistake.
    outDir: mode === "e2e" ? "dist-e2e" : "dist",
    // No asset turned into a `data:` URL: the CSP only allows files from the app's own origin (ADR 0006).
    assetsInlineLimit: 0,
  },
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/unit/setup.ts"],
    restoreMocks: true,
    env: { VITE_API_URL: apiUrl },
  },
}));
