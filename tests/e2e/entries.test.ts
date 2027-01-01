import type { Page } from "@playwright/test";

import { type Account, createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

async function logIn(page: Page, { email, password }: Account) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

for (const device of [
  // The bar takes the width of a phone; the column of a desktop, 240 px, with the AI budget under its entries.
  { name: "a phone", width: 412, height: 915, menuWidth: 412, underTheEntries: [], onTheTitleRow: [/^AI 0% used/] },
  { name: "a desktop", width: 1280, height: 720, menuWidth: 240, underTheEntries: [/^AI budget/], onTheTitleRow: [] },
]) {
  test(`on ${device.name}, a user goes through the four entries, each kept after a reload`, async ({ page }) => {
    const account = await createAccount();
    await page.setViewportSize(device);
    await page.goto("/login");
    await logIn(page, account);
    const menu = page.getByRole("navigation", { name: "Main menu" });
    const title = page.getByRole("heading", { level: 1 });
    const current = menu.locator("[aria-current=page]");
    await expect(title).toHaveText("Discover");
    await expect(current).toHaveText("Discover");
    // The four entries and no other: no Stats yet.
    await expect(menu.getByRole("listitem")).toHaveText(["Discover", "Rate", "Profile", "Account"]);
    // On a desktop, the card of the AI budget is a link of the menu too.
    await expect(menu.getByRole("link")).toHaveCount(4 + device.underTheEntries.length);
    const box = await menu.boundingBox();
    expect(box?.x, "the menu starts at the left edge").toBe(0);
    expect(box?.width).toBe(device.menuWidth);
    expect((box?.y ?? 0) + (box?.height ?? 0), "the menu reaches the bottom of the screen").toBe(device.height);

    await menu.getByRole("link", { name: "Rate" }).click();
    await expect(title).toHaveText("Rate");
    await expect(current).toHaveText("Rate");
    await page.reload();
    await expect(page).toHaveURL("/rate");
    await expect(page.getByRole("heading", { name: "Nothing to rate yet" })).toBeVisible();

    await menu.getByRole("link", { name: "Profile" }).click();
    await expect(title).toHaveText("Profile");
    await expect(current).toHaveText("Profile");
    await page.reload();
    await expect(page).toHaveURL("/profile");
    await expect(page.getByRole("heading", { name: "Your musical portrait" })).toBeVisible();

    await menu.getByRole("link", { name: "Account" }).click();
    await expect(title).toHaveText("Account");
    await expect(current).toHaveText("Account");
    await page.reload();
    await expect(page).toHaveURL("/account");
    await expect(page.getByText(account.email)).toBeVisible();

    await menu.getByRole("link", { name: "Discover" }).click();
    await expect(title).toHaveText("Discover");
    await expect(current).toHaveText("Discover");
    await page.reload();
    await expect(page).toHaveURL("/");
    await expect(title).toHaveText("Discover");
  });

  test(`on ${device.name}, the keyboard alone goes from one entry to another`, async ({ page }) => {
    const account = await createAccount();
    await page.setViewportSize(device);
    await page.goto("/login");
    await logIn(page, account);
    const menu = page.getByRole("navigation", { name: "Main menu" });
    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toHaveText("Discover");
    await expect(title).toBeFocused();

    const entry = (name: string | RegExp) => menu.getByRole("link", { name });
    const current = menu.locator("[aria-current=page]");
    // The menu is just before the title: going back from it meets the entries, the last one first.
    const goBackTo = async (name: string) => {
      for (const met of [...device.underTheEntries, "Account", "Profile", "Rate", "Discover"]) {
        await page.keyboard.press("Shift+Tab");
        await expect(entry(met)).toBeFocused();
        if (met === name) return;
      }
    };

    for (const name of ["Account", "Profile", "Discover", "Rate"]) {
      await goBackTo(name);
      await page.keyboard.press("Enter");

      await expect(title).toHaveText(name);
      await expect(title).toBeFocused();
      await expect(current).toHaveText(name);
    }

    // On a phone, the pill of the AI budget is on the row of the title, so just after it.
    for (const name of device.onTheTitleRow) {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name })).toBeFocused();
    }

    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Import my history" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(title).toHaveText("Import your history");
  });
}

test("on a short phone window, the bar stays at the bottom and does not cover the focused button", async ({ page }) => {
  const account = await createAccount();
  await page.goto("/login");
  await logIn(page, account);
  await expect(page.getByRole("heading", { level: 1, name: "Discover" })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 300 });
  await page.getByRole("link", { name: "Rate" }).click();
  const button = page.getByRole("link", { name: "Import my history" });
  const bar = page.getByRole("navigation", { name: "Main menu" });
  // The button just above the bottom edge, behind the bar.
  await button.evaluate((link) => {
    scrollTo(0, scrollY + link.getBoundingClientRect().bottom - innerHeight);
  });

  await button.focus();

  const covering = await bar.boundingBox();
  expect((covering?.y ?? 0) + (covering?.height ?? 0)).toBe(300);
  const focused = await button.boundingBox();
  expect((focused?.y ?? Infinity) + (focused?.height ?? 0)).toBeLessThanOrEqual(covering?.y ?? 0);
});

test("a screen that cannot load keeps the entries, to go elsewhere", async ({ page, context }) => {
  const account = await createAccount();
  await page.goto("/login");
  await logIn(page, account);
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
  await context.setOffline(true);

  await page.getByRole("link", { name: "Rate" }).click();

  await expect(page.getByRole("heading", { name: "This screen did not load" })).toBeVisible();
  await page.getByRole("link", { name: "Discover" }).click();
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
});
