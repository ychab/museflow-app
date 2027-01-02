import { accessibilityCheck } from "./accessibility.ts";
import { expect, test } from "./test.ts";

// The check itself, on mistakes made on purpose.

test("a text too faint in the dark theme alone is refused", async ({ page, inaccessible }) => {
  await page.goto("/login");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toBeVisible();

  // Readable on the light ground, not on the dark one. Not the very colour of the ground: axe leaves that to a human.
  await title.evaluate((heading) => (heading.style.color = "#3a3632"));

  await expect(title).toBeVisible();
  expect(inaccessible.splice(0)).toEqual(["/login dark: color-contrast h1"]);
});

test("a field without its label is refused", async ({ page, inaccessible }) => {
  await page.goto("/login");
  const email = page.getByLabel("Email");
  await expect(email).toBeVisible();

  await email.evaluate((input: HTMLInputElement) => input.labels?.[0]?.replaceWith(input));

  await expect(page.getByPlaceholder("you@example.com")).toBeVisible();
  expect(inaccessible.splice(0)).toContainEqual(expect.stringMatching(/^\/login: no label <input[^>]*type="email"/));
});

test("a text too faint in the light theme alone is refused", async ({ page, inaccessible }) => {
  await page.goto("/login");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toBeVisible();

  await title.evaluate((heading) => (heading.style.color = "#c9c4bc"));

  await expect(title).toBeVisible();
  expect(inaccessible.splice(0)).toEqual(["/login light: color-contrast h1"]);
});

test("a heading that skips a level is refused", async ({ page, inaccessible }) => {
  await page.goto("/login");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toBeVisible();

  await title.evaluate((heading) => {
    const skipped = document.createElement("h3");
    skipped.textContent = "Skipped";
    heading.after(skipped);
  });

  await expect(title).toBeVisible();
  expect(inaccessible.splice(0)).toContainEqual(expect.stringMatching(/^\/login light: heading-order /));
});

test("a faulty screen left in the middle of its check is refused when it shows again", async ({
  page,
  inaccessible,
}) => {
  await page.goto("/login");
  const email = page.getByLabel("Email");
  await expect(email).toBeVisible();
  await email.evaluate((input: HTMLInputElement) => input.labels?.[0]?.replaceWith(input));
  const found: string[] = [];
  const check = accessibilityCheck(found);
  // What the browser throws when the page leaves, once.
  const emulateMedia = page.emulateMedia.bind(page);
  page.emulateMedia = () => {
    page.emulateMedia = emulateMedia;
    return Promise.reject(new Error("Execution context was destroyed, most likely because of a navigation"));
  };

  await check(page);
  expect(found).toEqual([]);
  await check(page);

  expect(found).toContainEqual(expect.stringMatching(/^\/login: no label /));
  // The test's own check saw the fault too.
  await expect(page.getByPlaceholder("you@example.com")).toBeVisible();
  expect(inaccessible.splice(0)).not.toEqual([]);
});

test("a page that leaves between the loading of axe and its run fails nothing", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByLabel("Email")).toBeVisible();
  const evaluate = page.evaluate.bind(page) as (script: unknown, arg?: unknown) => Promise<unknown>;
  let hasLeft = false;
  // The run is the one script that takes the options of axe: the page leaves just before it, once.
  page.evaluate = (async (script: unknown, arg?: unknown) => {
    if (!hasLeft && typeof arg === "object" && arg !== null && "options" in arg) {
      hasLeft = true;
      await page.goto("/register");
    }
    return evaluate(script, arg);
  }) as typeof page.evaluate;
  const found: string[] = [];

  await accessibilityCheck(found)(page);

  expect(hasLeft).toBe(true);
  expect(found).toEqual([]);
});

test("what the check refuses fails the test", async ({ page }) => {
  // Playwright passes this test only if it fails: the list is left as it is.
  test.fail();
  await page.goto("/login");
  const email = page.getByLabel("Email");
  await expect(email).toBeVisible();

  await email.evaluate((input: HTMLInputElement) => input.labels?.[0]?.replaceWith(input));
});
