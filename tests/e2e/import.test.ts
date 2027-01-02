import { deferred } from "../unit/deferred.ts";
import { createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

// The fictional history of the backend, at the commit the app targets.
const HISTORY = ".e2e/museflow/e2e/assets/streaming-history.zip";

test("a user imports their history, is asked before leaving while it is sent, then is told on Discover when it is done", async ({
  page,
}) => {
  const account = await createAccount();
  await page.goto("/login");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password").fill(account.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.getByRole("link", { name: "I have my Spotify file" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Import your history" })).toBeVisible();
  // The file is held on its way, as a slow connection would.
  const connection = deferred();
  await page.route("**/tracks/streaming-history", async (route) => {
    await connection.promise;
    await route.continue();
  });

  await page.getByLabel("Choose the ZIP file").setInputFiles(HISTORY);

  await expect(page.getByRole("progressbar", { name: "Sending the file" })).toBeVisible();
  await expect(page.getByRole("main")).toContainText("Keep the app open until the file is sent.");
  await expect(page).toHaveURL("/import");

  // Another screen of the app: asked first. Escape keeps, as the button does, and the focus goes back where it was.
  const rate = page.getByRole("link", { name: "Rate" });
  const leave = page.getByRole("dialog", { name: "Stop sending the file?" });
  await rate.click();
  await expect(leave).toHaveAccessibleDescription(
    "If you leave now, the file is not sent: you will have to send it again from the start.",
  );
  await page.keyboard.press("Escape");
  await expect(leave).toBeHidden();
  await rate.click();
  await leave.getByRole("button", { name: "Keep sending" }).click();
  await expect(leave).toBeHidden();
  await expect(rate).toBeFocused();
  await expect(page).toHaveURL("/import");

  // A reload: the browser asks with its own question, and the user stays.
  // Reloaded a moment later: `evaluate` must return before the question blocks the page.
  const question = page.waitForEvent("dialog");
  await page.evaluate(() => setTimeout(() => location.reload()));
  const asked = await question;
  expect(asked.type()).toBe("beforeunload");
  await asked.dismiss();

  connection.resolve();

  await expect(page.getByRole("main")).toContainText("you can close the app");
  await expect(page.getByRole("link", { name: "Continue" })).toHaveAttribute("href", "/");
  // The user goes elsewhere without passing by Discover: the end of the import is told on its entry, without a reload.
  await page.getByRole("link", { name: "Rate" }).click();
  const discover = page.getByRole("link", { name: /Discover.*something new/ });
  await expect(discover).toBeVisible({ timeout: 30_000 });
  await discover.click();

  await expect(page.getByRole("heading", { name: /tracks found$/ })).toBeVisible();
  await expect(page.locator("[aria-current=step]")).toContainText("Your profile");
  await expect(page.getByRole("link", { name: "Discover", exact: true })).toBeVisible();
  // As on another device, or after a reload: the job is found again.
  await page.reload();
  await expect(page.getByRole("heading", { name: /tracks found$/ })).toBeVisible();
});
