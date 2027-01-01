import type { Page } from "@playwright/test";

import { type Account, createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

async function logIn(page: Page, { email, password }: Account) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

for (const device of [
  { name: "a phone", width: 412, height: 915, menu: "at the bottom" },
  { name: "a desktop", width: 1280, height: 720, menu: "on the left" },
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
    await expect(menu.getByRole("link")).toHaveText(["Discover", "Rate", "Profile", "Account"]);
    const box = await menu.boundingBox();
    const where = box?.x === 0 && box.width === device.width ? "at the bottom" : "on the left";
    expect(where).toBe(device.menu);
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

    // The menu is just before the title: going back from it meets the entries, the last one first.
    await page.keyboard.press("Shift+Tab");
    await expect(menu.getByRole("link", { name: "Account" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(menu.getByRole("link", { name: "Profile" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(menu.getByRole("link", { name: "Rate" })).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(title).toHaveText("Rate");
    await expect(title).toBeFocused();
    await expect(menu.locator("[aria-current=page]")).toHaveText("Rate");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Import my history" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(title).toHaveText("Discover");
  });
}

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
