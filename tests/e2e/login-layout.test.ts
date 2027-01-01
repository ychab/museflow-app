import type { Locator, Page } from "@playwright/test";

import { newAddress } from "./backend.ts";
import { expect, test } from "./test.ts";

const REFUSAL = "The email or the password is wrong.";

// The space between two elements that follow each other, with room to spare. A button pinned at the bottom of a tall
// screen is hundreds of pixels further.
const NEXT_TO = 40;

async function tryToLogIn(page: Page, { email, password }: { email: string; password: string }) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

async function edges(element: Locator) {
  // Playwright gives no box to an element that is not displayed.
  const box = await element.boundingBox();
  if (!box) throw new Error("not on the screen");
  return { top: box.y, bottom: box.y + box.height };
}

for (const screen of [
  { name: "in landscape", width: 1344, height: 800 },
  { name: "in portrait", width: 900, height: 1344 },
]) {
  test(`on a wide screen ${screen.name}, a refused login says so between the password and the button`, async ({
    page,
  }) => {
    await page.setViewportSize(screen);
    await page.goto("/login");

    await tryToLogIn(page, { email: newAddress(), password: "a-wrong-password" });

    const error = page.getByRole("alert");
    await expect(error).toHaveText(REFUSAL);
    const field = await edges(page.getByLabel("Password"));
    const refusal = await edges(error);
    const button = await edges(page.getByRole("button", { name: "Log in" }));
    expect(refusal.top - field.bottom, "from the password down to the error").toBeGreaterThan(0);
    expect(refusal.top - field.bottom, "from the password down to the error").toBeLessThan(NEXT_TO);
    expect(button.top - refusal.bottom, "from the error down to the button").toBeGreaterThan(0);
    expect(button.top - refusal.bottom, "from the error down to the button").toBeLessThan(NEXT_TO);
    // Centred: as much room above the content of the screen as below it.
    // The covers at the top are decoration, hidden from assistive tools: no role nor text finds them.
    const covers = await edges(page.getByRole("main").locator("> :first-child"));
    const last = await edges(page.getByRole("link", { name: "Create an account" }));
    expect(Math.abs(covers.top - (screen.height - last.bottom)), "the gap between the two margins").toBeLessThan(16);
  });
}

test("on a wide screen, the buttons of the mailbox follow its message", async ({ page }) => {
  await page.setViewportSize({ width: 1344, height: 800 });
  // The address a registration keeps for this tab. Set by hand: the API sends only a few emails an hour.
  await page.addInitScript((email) => sessionStorage.setItem("museflow.sentAddress", email), newAddress());

  await page.goto("/register/sent");

  const message = await edges(page.getByText("Nothing came?"));
  const button = await edges(page.getByRole("button", { name: "Send the email again" }));
  // The empty line that will say the email was sent again stands between the two.
  expect(button.top - message.bottom, "from the message down to the button").toBeLessThan(2 * NEXT_TO);
});

test("on a phone, the refusal of a login and its button stay at the bottom of the screen", async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto("/login");

  await tryToLogIn(page, { email: newAddress(), password: "a-wrong-password" });

  const error = page.getByRole("alert");
  await expect(error).toHaveText(REFUSAL);
  const refusal = await edges(error);
  // The link to the registration is the last thing on the screen, right under the button.
  const button = await edges(page.getByRole("button", { name: "Log in" }));
  const link = await edges(page.getByRole("link", { name: "Create an account" }));
  expect(915 - link.bottom, "from the link down to the edge of the screen").toBeLessThan(NEXT_TO);
  expect(link.top - button.bottom, "from the button down to the link").toBeLessThan(NEXT_TO);
  expect(button.top - refusal.bottom, "from the error down to the button").toBeLessThan(NEXT_TO);
});
