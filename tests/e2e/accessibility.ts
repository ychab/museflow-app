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

  return async (page: Page) => {
    if (page.url() === "about:blank") return;
    const state = await page.evaluate(() => location.pathname + document.body.innerHTML);
    if (checked.has(state)) return;
    checked.add(state);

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
    found.push(...unlabelled.map((field) => `${new URL(page.url()).pathname}: no label ${field}`));

    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      // The default mode opens a blank page to gather the frames, and the app has none (its policy refuses them).
      const { violations } = await new AxeBuilder({ page }).setLegacyMode().withTags(RULES).analyze();
      for (const { id, nodes } of violations) {
        for (const { target } of nodes) {
          found.push(`${new URL(page.url()).pathname} ${colorScheme}: ${id} ${target.join(" ")}`);
        }
      }
    }
    await page.emulateMedia({ colorScheme: null });
  };
}
