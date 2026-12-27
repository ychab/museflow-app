import { mkdirSync, writeFileSync } from "node:fs";
import { matchesGlob, relative } from "node:path";

import { createInstrumenter } from "istanbul-lib-instrument";
import type { Plugin } from "vite";

declare global {
  /** The counters of the code that ran, set by the code itself once it is counted. */
  var __coverage__: object | undefined;
}

const MEASURED = "src/**/*.{ts,tsx}";
const GENERATED = ["src/**/*.gen.ts", "src/**/generated/**"];

/** Every report lands here, whichever suite wrote it: `pnpm test:coverage` adds them up. */
export const RAW_COVERAGE = "coverage/raw";

/**
 * Adds counters to the app's code, which note what the tests run.
 *
 * Unit and e2e tests share it, on the source as written: their reports then name the same lines and columns, and a branch
 * half covered by each counts as covered. The ready-made plugins count the compiled code, each its own way: added up, their
 * reports disagree.
 */
export function countCoverage({ baseline }: { baseline?: string } = {}): Plugin {
  const files: Record<string, object> = {};

  return {
    name: "museflow:coverage",
    // Before any other plugin touches the code.
    enforce: "pre",
    transform(code, id) {
      const [file = id] = id.split("?");
      const path = relative(process.cwd(), file);
      if (!matchesGlob(path, MEASURED) || GENERATED.some((glob) => matchesGlob(path, glob))) return null;

      const instrumenter = createInstrumenter({
        esModules: true,
        produceSourceMap: true,
        parserPlugins: ["typescript", "jsx"],
        coverageGlobalScope: "globalThis",
        // Found without `new Function`, which the Content-Security-Policy refuses (ADR 0006).
        coverageGlobalScopeFunc: false,
      });
      const counted = instrumenter.instrumentSync(code, file);
      files[file] = instrumenter.lastFileCoverage();
      return { code: counted, map: JSON.stringify(instrumenter.lastSourceMap()) };
    },
    // The app's files with every counter at zero: a screen no test opens is in the report, not absent from it.
    writeBundle() {
      if (!baseline) return;
      mkdirSync(RAW_COVERAGE, { recursive: true });
      writeFileSync(`${RAW_COVERAGE}/${baseline}.json`, JSON.stringify(files));
    },
  };
}
