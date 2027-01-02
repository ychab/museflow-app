import type { Page } from "@playwright/test";

import { type Account, createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

async function logIn(page: Page, { email, password }: Account) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

// The stack gives each account a budget by the week, none of it used.
for (const device of [
  { name: "a phone", shape: "pill", width: 412, height: 915, link: "AI 0% used this week. Details" },
  { name: "a desktop", shape: "card", width: 1280, height: 720, link: /^AI budget: 0% ?Renews on / },
]) {
  test(`on ${device.name}, a user sees the ${device.shape} of the AI budget, opens it and comes back`, async ({
    page,
  }) => {
    const account = await createAccount();
    await page.setViewportSize(device);
    await page.goto("/login");
    await logIn(page, account);
    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toHaveText("Discover");

    await page.getByRole("link", { name: device.link }).click();

    await expect(page).toHaveURL("/budget");
    await expect(title).toHaveText("Your AI budget");
    await expect(page.getByRole("meter", { name: "AI budget for the week" })).toHaveAttribute(
      "aria-valuetext",
      "0% used this week",
    );
    const menu = page.getByRole("navigation", { name: "Main menu" });
    await expect(menu.getByRole("link", { name: "Account" })).toHaveAttribute("aria-current", "page");

    await page.getByRole("banner").getByRole("link", { name: "Account" }).click();
    await expect(title).toHaveText("Account");
    await expect(page.getByRole("link", { name: device.link })).toBeVisible();
  });
}
