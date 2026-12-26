import { defineConfig, devices } from "@playwright/test";

// The only origin the API of the e2e stack allows (ADR 0006).
const app = "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: ".cache/e2e-results",
  forbidOnly: true,
  // A test that passes at the second try hides a bug.
  retries: 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: ".cache/e2e-report" }]],
  use: { baseURL: app, locale: "en-US", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // The production build, plus the counters of the coverage.
    command: "pnpm exec vite build --mode e2e && pnpm exec vite preview --mode e2e",
    url: app,
    env: { VITE_API_URL: "http://127.0.0.1:8010" },
    // Another server on this port would be tested in place of ours.
    reuseExistingServer: false,
  },
});
