import { createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

// The fictional history of the backend, at the commit the app targets.
const HISTORY = ".e2e/museflow/e2e/assets/streaming-history.zip";

test("a user asks for a playlist, reloads while it is made, and gets to it", async ({ page }) => {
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
  await page.getByRole("button", { name: /Start the build/ }).click();
  await expect(page.getByRole("link", { name: "Read my profile" })).toBeVisible({ timeout: 60_000 });
  await page.getByRole("link", { name: /Create my first playlist/ }).click();

  await expect(page.getByRole("heading", { level: 1, name: "New playlist" })).toBeVisible();
  await page.getByLabel(/Anything in mind/).fill("Slow jazz for a rainy evening");
  await page.getByRole("button", { name: /Back to my roots/ }).click();
  await page.getByRole("button", { name: "Fewer tracks" }).click();
  await page.getByRole("button", { name: /Create the playlist/ }).click();

  await expect(page).toHaveURL(/\/playlists\/new\/[\da-f-]{36}$/);
  await page.reload();
  // The fake AI is quick: the playlist may be ready before it is seen being made.
  await page.getByRole("link", { name: "Open the playlist" }).click({ timeout: 60_000 });
  await expect(page).toHaveURL(/\/playlists\/[\da-f-]{36}$/);
});
