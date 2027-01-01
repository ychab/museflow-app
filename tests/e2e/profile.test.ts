import { createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

// The fictional history of the backend, at the commit the app targets.
const HISTORY = ".e2e/museflow/e2e/assets/streaming-history.zip";

test("a user builds their profile from their history, is told when it is ready, and reads it", async ({ page }) => {
  const account = await createAccount();
  await page.goto("/login");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("link", { name: "I have my Spotify file" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Import your history" })).toBeVisible();
  await page.getByLabel("Choose the ZIP file").setInputFiles(HISTORY);
  await page.getByRole("link", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: /tracks found$/ })).toBeVisible({ timeout: 30_000 });

  await page.getByRole("link", { name: /Build my profile/ }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Build your profile" })).toBeVisible();
  await expect(page.getByLabel("Name of the profile")).toHaveValue("My profile");
  await page.getByLabel("Name of the profile").fill("Night Harbour");
  await page.getByRole("button", { name: /Start the build/ }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Discover" })).toBeVisible();
  // The fake AI is quick: the build may be over before it is seen under way.
  await expect(page.getByRole("link", { name: "Read my profile" })).toBeVisible({ timeout: 60_000 });
  // The end of the build is marked on the entry of what it made.
  await page.getByRole("link", { name: /Profile.*something new/ }).click();
  // The portrait of the fake AI.
  await expect(page.getByRole("heading", { level: 2, name: "The Night Harbour Keeper" })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main).toContainText("Night Harbour · Default");
  await expect(main).toContainText("Warm guitars at dusk");
  await expect(main).toContainText("Your way of discovering: The Deep Diver");
  await expect(main).toContainText("A drift from guitar ballads to ambient night drives over 2025");
  await expect(page.getByRole("heading", { level: 2, name: "Right now" })).toBeVisible();
  await expect(main).toContainText("Neo soul");
  await expect(page.getByRole("heading", { level: 2, name: "All along" })).toBeVisible();
  await expect(main).toContainText("Indie rock");
  await expect(page.getByRole("heading", { level: 2, name: "Your eras" })).toBeVisible();
  await expect(main).toContainText("Lantern-lit Evenings");
  await expect(main).toContainText("Melancholic · Peaceful");
});
