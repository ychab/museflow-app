import { AxeBuilder } from "@axe-core/playwright";
import type { Page } from "@playwright/test";

// WCAG up to 2.2 AA, plus axe's own advice: the order of the headings is only there.
const RULES = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

/**
 * A check of what the browser shows, light and dark. What it refuses goes in `found`. A state of a screen already
 * checked is passed over.
 */
export function accessibilityCheck(found: string[]) {
  const checked = new Set<string>();

  const check = async (page: Page) => {
    if (page.url() === "about:blank") return;
    const read = () =>
      page.evaluate(() => {
        // Marks this document: the one that replaces it has no mark.
        Object.assign(window, { isUnderCheck: true });
        return {
          state: location.pathname + document.body.innerHTML,
          isBlank: document.body.textContent?.trim() === "",
        };
      });
    const { state, isBlank } = await read();
    // Between two screens, while the code of the next one downloads: there is no screen to check.
    if (isBlank || checked.has(state)) return;
    checked.add(state);
    try {
      // axe takes a placeholder for a name, but it leaves the screen at the first letter typed.
      const unlabelled = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLInputElement>("input:not([type=hidden]), select, textarea")]
          .filter(
            (field) =>
              ![...(field.labels ?? [])].some((label) => label.textContent?.trim()) &&
              !field.ariaLabel &&
              !field.hasAttribute("aria-labelledby"),
          )
          .map((field) => field.outerHTML),
      );
      const refused = unlabelled.map((field) => `${new URL(page.url()).pathname}: no label ${field}`);

      for (const colorScheme of ["light", "dark"] as const) {
        await page.emulateMedia({ colorScheme });
        // The default mode opens a blank page to gather the frames, and the app has none (its policy refuses them).
        const { violations } = await new AxeBuilder({ page }).setLegacyMode().withTags(RULES).analyze();
        for (const { id, nodes } of violations) {
          for (const { target } of nodes) {
            refused.push(`${new URL(page.url()).pathname} ${colorScheme}: ${id} ${target.join(" ")}`);
          }
        }
      }
      await page.emulateMedia({ colorScheme: null });

      // Another screen came in the middle of the check: what was found may be of neither. It is checked in its turn.
      if ((await read()).state === state) found.push(...refused);
      else checked.delete(state);
    } catch (error) {
      // Not checked after all: the next time this state shows, it is.
      checked.delete(state);
      // The page left for another, which has no axe: whatever broke, the next screen is checked in its turn. On the
      // same document, as when axe does not load at all, the error stands.
      if (await page.evaluate(() => "isUnderCheck" in window)) throw error;
    }
  };

  return async (page: Page) => {
    try {
      await check(page);
    } catch (error) {
      // The page left for another, as for Spotify's, in the middle of the check: the next screen is checked in its turn.
      if (!(error instanceof Error && error.message.includes("Execution context was destroyed"))) throw error;
    }
  };
}
