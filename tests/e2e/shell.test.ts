import { expect, test } from "./test.ts";

test("the app opens on its first screen", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your listening leads you to new artists.");
});
