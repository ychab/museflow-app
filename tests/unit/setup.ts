import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { locks } from "node:worker_threads";

import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

import { RAW_COVERAGE } from "../../coverage.config.ts";
import { server } from "./api/server.ts";

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
  localStorage.clear();
  sessionStorage.clear();
});
afterAll(async () => {
  server.close();
  // Set by the coverage plugin once a file of src/ ran (coverage.config.ts).
  if (!globalThis.__coverage__) return;
  await mkdir(RAW_COVERAGE, { recursive: true });
  await writeFile(`${RAW_COVERAGE}/unit-${randomUUID()}.json`, JSON.stringify(globalThis.__coverage__));
});

// jsdom lacks the locks the tabs share (src/api/session.ts): Node.js has the same ones.
Object.defineProperty(navigator, "locks", { value: locks });

// jsdom has no layout: the router's scroll to the top of a new screen would only print a warning.
window.scrollTo = () => undefined;

// Nor the opening and closing of a `<dialog>`: enough for the tests to see it shown, and closed as Escape does.
HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
  this.open = false;
  this.dispatchEvent(new Event("close"));
};
