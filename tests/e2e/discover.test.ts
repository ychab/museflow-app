import { createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

for (const device of [
  { name: "a phone", sideBySide: false, width: 412, height: 915 },
  { name: "a desktop", sideBySide: true, width: 1344, height: 800 },
]) {
  test(`on ${device.name}, a user with no history sees the three steps, then how to ask for the file`, async ({
    page,
  }) => {
    const account = await createAccount();
    await page.setViewportSize(device);
    await page.goto("/login");
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Password").fill(account.password);
    await page.getByRole("button", { name: "Log in" }).click();

    await expect(page.getByRole("heading", { name: "Let's start with your listening" })).toBeVisible();
    const steps = page.getByRole("main").getByRole("listitem");
    await expect(steps).toContainText(["Your history", "Your profile", "Your first playlist"]);
    // One after the other: at once, the two calls block on the accessibility check.
    const first = await steps.nth(0).boundingBox();
    const second = await steps.nth(1).boundingBox();
    expect(first?.y === second?.y).toBe(device.sideBySide);
    // What a screen reader says of the next step.
    await expect(page.locator("[aria-current=step]")).toContainText("Your history");

    await page.getByRole("link", { name: "How do I get it?" }).click();

    await expect(page).toHaveURL("/import/request");
    await expect(page.getByRole("heading", { level: 1, name: "Request your history" })).toBeVisible();
    await expect(steps).toContainText([
      "Open Spotify's privacy page",
      "Tick “Extended streaming history”",
      "Confirm in Spotify's email",
      "Wait for the email with the file",
    ]);
    const spotify = page.getByRole("link", { name: "Open Spotify's page (new tab)" });
    await expect(spotify).toHaveAttribute("href", "https://www.spotify.com/account/privacy/");
    await expect(spotify).toHaveAttribute("target", "_blank");
    const menu = page.getByRole("navigation", { name: "Main menu" });
    await expect(menu.locator("[aria-current=page]")).toHaveText("Discover");

    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: "Request your history" })).toBeVisible();

    await page.getByRole("banner").getByRole("link", { name: "Discover" }).click();
    await expect(page.getByRole("heading", { name: "Let's start with your listening" })).toBeVisible();
  });
}
