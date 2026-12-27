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

  await expect(page.locator("input[type=email]")).toBeVisible();
  expect(inaccessible.splice(0)).toContainEqual(expect.stringMatching(/^\/login: no label <input[^>]*type="email"/));
});
