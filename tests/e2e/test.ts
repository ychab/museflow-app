import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

import { type BrowserContext, test as base } from "@playwright/test";

import { RAW_COVERAGE } from "../../coverage.config.ts";

const save = (counters: string) => writeFile(`${RAW_COVERAGE}/e2e-${randomUUID()}.json`, counters);

/** Playwright's `test`, which also keeps what each page ran of the app's code. Every e2e test imports this one. */
export const test = base.extend<{ context: BrowserContext }>({
  context: async ({ context }, use) => {
    await mkdir(RAW_COVERAGE, { recursive: true });

    // A page loses its counters when it is left: they are saved just before.
    await context.exposeFunction("saveCoverage", save);
    await context.addInitScript(() => {
      addEventListener("beforeunload", () => {
        const { saveCoverage } = globalThis as unknown as { saveCoverage: typeof save };
        if (globalThis.__coverage__) void saveCoverage(JSON.stringify(globalThis.__coverage__));
      });
    });

    await use(context);

    for (const page of context.pages()) {
      const counters = await page.evaluate(() => globalThis.__coverage__ && JSON.stringify(globalThis.__coverage__));
      if (counters) await save(counters);
    }
  },
});

export { expect } from "@playwright/test";
