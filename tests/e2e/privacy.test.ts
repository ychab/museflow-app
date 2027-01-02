import type { Page } from "@playwright/test";

import { type Account, createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

async function logIn(page: Page, { email, password }: Account) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

const ESSENTIALS = [
  "An AI reads what you listen to",
  "Your listening and your ratings are kept",
  "One person can read them",
  "You can delete your account",
];

test("a visitor learns at the registration that an AI will read their history, and what becomes of their data", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/register");
  await expect(page.getByText("an AI will read what you listen to")).toBeVisible();
  await page.getByLabel("Email").fill("visitor@example.com");

  await page.getByRole("link", { name: "What happens to your data" }).click();

  await expect(page).toHaveURL("/privacy");
  await expect(page.getByRole("heading", { level: 1, name: "Your data" })).toBeVisible();
  // The essentials, on a phone, without scrolling.
  for (const essential of ESSENTIALS) {
    await expect(page.getByRole("heading", { name: essential }), essential).toBeInViewport({ ratio: 1 });
  }
  await expect(page.getByText("A few traces remain")).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("navigation", { name: "Main menu" })).toBeHidden();
  // The details are folded until the visitor asks.
  const deletion = page.getByText("ask the person who gave you access.");
  await expect(deletion).toBeHidden();
  await page.getByText("Deleting your account, and what remains").click();
  await expect(deletion).toBeVisible();
  await page.getByText("Who receives what").click();
  await expect(page.getByText("an intermediary, then the company that runs the AI")).toBeVisible();

  // The page survives a reload, and leads back to the registration.
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Your data" })).toBeVisible();
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page).toHaveURL("/register");
  // The address typed before reading is still there.
  await expect(page.getByLabel("Email")).toHaveValue("visitor@example.com");
});

for (const device of [
  // Not 844 px high, as above: behind the login, the bar of the entries would then cut a folded detail down to a sliver,
  // which the accessibility check takes for a target too small to touch. One scroll frees it.
  { name: "a phone", width: 412, height: 915, budget: /^AI 0% used/ },
  { name: "a desktop", width: 1344, height: 900, budget: /^AI budget/ },
]) {
  test(`on ${device.name}, a logged-in user opens Your data, with Account as the current entry, and goes back to it`, async ({
    page,
  }) => {
    const account = await createAccount();
    await page.setViewportSize(device);
    await page.goto("/login");
    await logIn(page, account);
    await expect(page.getByRole("heading", { level: 1, name: "Discover" })).toBeVisible();

    await page.goto("/privacy");

    await expect(page.getByRole("heading", { level: 1, name: "Your data" })).toBeVisible();
    const menu = page.getByRole("navigation", { name: "Main menu" });
    await expect(menu.locator("[aria-current=page]")).toHaveText("Account");
    await expect(page.getByRole("link", { name: device.budget })).toBeVisible();
    // The back link, outside the menu which has an "Account" too.
    const back = page.getByRole("navigation").filter({ hasNotText: "Discover" });
    await back.getByRole("link", { name: "Account" }).click();
    await expect(page).toHaveURL("/account");
    await expect(page.getByText(account.email)).toBeVisible();
  });
}
