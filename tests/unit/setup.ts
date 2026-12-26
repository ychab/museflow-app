import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

import { RAW_COVERAGE } from "../../coverage.config.ts";
import { server } from "./api/server.ts";

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(async () => {
  server.close();
  // Set by the coverage plugin once a file of src/ ran (coverage.config.ts).
  if (!globalThis.__coverage__) return;
  await mkdir(RAW_COVERAGE, { recursive: true });
  await writeFile(`${RAW_COVERAGE}/unit-${randomUUID()}.json`, JSON.stringify(globalThis.__coverage__));
});

// jsdom has no layout: the router's scroll to the top of a new screen would only print a warning.
window.scrollTo = () => undefined;
