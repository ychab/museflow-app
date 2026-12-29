import { expect, test } from "./test.ts";

test("a visitor who loses the network is told at the top of the screen, until it is back", async ({
  page,
  context,
}) => {
  const banner = page.getByText("You are offline. Check your connection.");
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await expect(banner).toBeHidden();

  await context.setOffline(true);

  await expect(banner).toBeVisible();
  await expect(banner).toBeInViewport();

  await context.setOffline(false);

  await expect(banner).toBeHidden();
});
