import type { Page } from "@playwright/test";

import { type Account, createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

// The registration journey (auth.test.ts) walks the first connection.

const AUTHORIZE = "http://127.0.0.1:8090/spotify/authorize*";

// Discover shows for a moment even without Spotify, until the account is read: the Account's email tells them apart.
async function expectConnected(page: Page, { email }: Account) {
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
  await page.getByRole("link", { name: "Account" }).click();
  await expect(page.getByText(email)).toBeVisible();
}

async function logIn(page: Page, { email, password }: Account) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("a user who refuses at Spotify reads what happened, and connects at the second try", async ({ page }) => {
  const account = await createAccount({ connected: false });
  await page.goto("/login");
  await logIn(page, account);
  await expect(page).toHaveURL("/connect");
  // What Spotify does when the user presses "Cancel" on its page.
  await page.route(AUTHORIZE, (route) =>
    route.fulfill({
      status: 302,
      headers: { location: "http://127.0.0.1:3000/spotify/callback?error=access_denied&state=fictional" },
    }),
  );

  await page.getByRole("button", { name: "Continue to Spotify" }).click();

  await expect(page.getByRole("alert")).toContainText("The connection did not go through");
  await expect(page.getByRole("alert")).toContainText("Access was refused or has expired.");
  await page.unroute(AUTHORIZE);
  await page.getByRole("button", { name: "Try again" }).click();
  await expectConnected(page, account);
});

test("a user who reloads while Spotify's answer is sent is not stuck", async ({ page }) => {
  const account = await createAccount({ connected: false });
  await page.goto("/login");
  await logIn(page, account);
  // An API that does not answer, so that the screen stays.
  const sent: string[] = [];
  await page.route("**/spotify/connect/complete*", (route) => void sent.push(route.request().url()));

  await page.getByRole("button", { name: "Continue to Spotify" }).click();

  await expect.poll(() => sent.length).toBe(1);
  await expect(page.getByRole("heading", { name: "Connecting Spotify" })).toBeVisible();
  await expect(page.getByText("One moment…")).toBeVisible();
  // The code and the state have left the address.
  await expect(page).toHaveURL("/spotify/callback");
  await page.reload();
  await expect(page).toHaveURL("/connect");
  await expect(page.getByRole("button", { name: "Continue to Spotify" })).toBeVisible();
});

test("a user already connected may connect again", async ({ page }) => {
  const account = await createAccount();
  await page.goto("/connect");
  await logIn(page, account);

  const completed = page.waitForResponse("**/spotify/connect/complete*");

  await page.getByRole("button", { name: "Continue to Spotify" }).click();

  expect((await completed).ok()).toBe(true);
  await expectConnected(page, account);
});

test("a code already used is refused by the API, and the user can start again", async ({ page }) => {
  const account = await createAccount({ connected: false });
  await page.goto("/login");
  await logIn(page, account);
  await expect(page).toHaveURL("/connect");
  const visited = await page.evaluate(() => history.length);
  const answered = page.waitForRequest("**/spotify/callback?*");
  await page.getByRole("button", { name: "Continue to Spotify" }).click();
  const answer = (await answered).url();
  await expect(page.getByRole("heading", { name: "Discover" })).toBeVisible();
  // One page more: the address with the secrets was replaced, not left behind.
  expect(await page.evaluate(() => history.length)).toBe(visited + 1);

  await page.goto(answer);

  await expect(page.getByRole("alert")).toContainText("The connection did not go through");
  await expect(page.getByRole("alert")).toContainText("Access was refused or has expired.");
  await expect(page).toHaveURL("/connect?failed=oauth_state_invalid");
});
