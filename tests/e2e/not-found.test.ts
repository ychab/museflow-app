import { expect, test } from "./test.ts";

test("a visitor who follows a broken link is told so, and goes on to the login", async ({ page }) => {
  await page.goto("/nothing-here");
  await expect(page.getByRole("heading", { name: "This page does not exist" })).toBeVisible();
  await expect(page).toHaveTitle("This page does not exist · MuseFlow");

  await page.getByRole("link", { name: "Go to the home page" }).click();

  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
});
