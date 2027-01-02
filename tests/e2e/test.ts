import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

import { type BrowserContext, expect, test as base } from "@playwright/test";

import { RAW_COVERAGE } from "../../coverage.config.ts";
import { accessibilityCheck } from "./accessibility.ts";

const save = (counters: string) => writeFile(`${RAW_COVERAGE}/e2e-${randomUUID()}.json`, counters);

// One transparent pixel.
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

type Fixtures = { context: BrowserContext; violations: string[]; inaccessible: string[] };

/**
 * Playwright's `test`, which also keeps what each page ran of the app's code, and fails when a page breaks the
 * Content-Security-Policy or an accessibility rule. Every e2e test imports this one.
 */
export const test = base.extend<Fixtures>({
  /** What the policy refused. A test that provokes a refusal checks it, then empties the list. */
  // oxlint-disable-next-line no-empty-pattern -- Playwright reads the fixtures used from this pattern
  violations: async ({}, use) => {
    await use([]);
  },

  /** What the accessibility check refused. Same use as `violations`. */
  // oxlint-disable-next-line no-empty-pattern -- as above
  inaccessible: async ({}, use) => {
    await use([]);
  },

  context: async ({ context, violations, inaccessible }, use) => {
    const check = accessibilityCheck(inaccessible);
    // Playwright runs this before each action and each try of an assertion on a locator, so on the screens a test uses,
    // with no line in the test. It may see a screen still loading: the next one, or the end of the test, sees it loaded.
    context.on(
      "page",
      (page) => void page.addLocatorHandler(page.locator("body"), () => check(page), { noWaitAfter: true }),
    );

    // Backend request 33: the stack's fake Spotify serves its covers from a made-up host, which the security policy refuses: they are moved
    // to the host of the real ones, and each is answered here by a plain image.
    await context.route("**/api/v1/tracks/covers?*", async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replaceAll("https://img.example.com/", "https://i.scdn.co/");
      await route.fulfill({ response, body });
    });
    await context.route("https://i.scdn.co/**", (route) => route.fulfill({ contentType: "image/png", body: PIXEL }));

    await context.exposeFunction("saveViolation", (violation: string) => violations.push(violation));
    await context.addInitScript(() => {
      addEventListener("securitypolicyviolation", ({ effectiveDirective, blockedURI }) => {
        const { saveViolation } = globalThis as unknown as { saveViolation: (violation: string) => void };
        saveViolation(`${effectiveDirective} ${blockedURI}`);
      });
    });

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
      // The last screen may have been checked by no locator.
      await check(page);
      const counters = await page.evaluate(() => globalThis.__coverage__ && JSON.stringify(globalThis.__coverage__));
      if (counters) await save(counters);
    }

    expect(violations, "what the Content-Security-Policy refused").toEqual([]);
    expect(inaccessible, "what the accessibility check refused").toEqual([]);
  },
});

export { expect };
