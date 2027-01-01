import { createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

// The fictional history of the backend, at the commit the app targets.
const HISTORY = ".e2e/museflow/e2e/assets/streaming-history.zip";

test("a user builds their profile from their history, and is told when it is ready", async ({ page }) => {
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
  await expect(page.getByRole("heading", { level: 2, name: "Your profile is ready" })).toBeVisible();
  await expect(page.getByRole("main")).toContainText("Night Harbour");

  // Built already: the same title is refused.
  await page.goto("/profile/build");
  await page.getByLabel("Name of the profile").fill("Night Harbour");
  await page.getByRole("button", { name: /Start the build/ }).click();
  await expect(page.getByRole("alert")).toContainText("You already have a profile of this name.");
});
