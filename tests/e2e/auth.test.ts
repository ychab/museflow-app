import type { Page } from "@playwright/test";

import { type Account, createAccount, lastEmailLink, newAddress } from "./backend.ts";
import { expect, test } from "./test.ts";

async function logIn(page: Page, { email, password }: Account) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

test("a visitor registers through the link of the email, connects Spotify, logs out, and logs in again", async ({
  page,
}) => {
  const account = { email: newAddress(), password: "fictional-password" };

  await page.goto("/");
  await expect(page).toHaveURL("/login");
  await page.getByRole("link", { name: "Create an account" }).click();
  // Both screens have an email field: the next line must not fill the one of the screen we leave.
  await expect(page.getByRole("heading", { name: "Create an account" })).toBeVisible();
  await page.getByLabel("Email").fill(account.email);
  await page.getByRole("button", { name: "Get the link" }).click();
  await expect(page.getByRole("heading", { name: "Check your mailbox" })).toBeVisible();
  await expect(page).toHaveURL("/register/sent");
  await page.reload();
  await expect(page.getByText(account.email)).toBeVisible();

  const link = await lastEmailLink(account.email);
  expect(link).toMatch(/^http:\/\/127\.0\.0\.1:3000\/register\/confirm#token=\S+$/);
  const visited = await page.evaluate(() => history.length);
  await page.goto(link);

  // The secret has left the address, and the browser keeps it nowhere.
  await expect(page.getByRole("heading", { name: "Choose a password" })).toBeVisible();
  await expect(page).toHaveURL("/register/confirm");
  const kept = await page.evaluate(() => JSON.stringify([history.state, localStorage, sessionStorage]));
  expect(kept).not.toContain(new URL(link).hash.replace("#token=", ""));
  // One page more, not two: the address with the secret was replaced, not left behind.
  expect(await page.evaluate(() => history.length)).toBe(visited + 1);

  await page.getByLabel("Password").fill(account.password);
  await page.getByRole("button", { name: "Create my account" }).click();
  // Spotify comes first: the stack's fake one agrees at once and sends the browser back.
  await expect(page.getByRole("heading", { name: "Connect Spotify" })).toBeVisible();
  await expect(page).toHaveURL("/connect");
  await page.getByRole("button", { name: "Continue to Spotify" }).click();
  const discover = page.getByRole("heading", { level: 1, name: "Discover" });
  await expect(discover).toBeVisible();

  await page.getByRole("link", { name: "Account" }).click();
  await expect(page.getByText(account.email)).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  // The bare address: the next login opens Discover, not the screen left by the logout (ADR 0015).
  await expect(page).toHaveURL("/login");

  await logIn(page, account);
  await expect(discover).toBeVisible();
  await expect(page).toHaveURL("/");
});

test("a user who opens a screen logs in, lands on it, and stays logged in after a reload", async ({ page }) => {
  const account = await createAccount();

  await page.goto("/account");
  await logIn(page, account);
  await expect(page).toHaveURL("/account");
  await expect(page.getByText(account.email)).toBeVisible();

  await page.reload();

  await expect(page.getByText(account.email)).toBeVisible();
});

test("two tabs that renew the session at once both stay logged in", async ({ page, context }) => {
  const account = await createAccount();
  await page.goto("/account");
  await logIn(page, account);
  await expect(page.getByText(account.email)).toBeVisible();
  const other = await context.newPage();
  // Slow enough for the two renewals to overlap, if nothing kept them apart.
  const sent: (string | null)[] = [];
  await context.route("**/users/token/refresh", async (route) => {
    sent.push(route.request().postData());
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });

  // A page just loaded has no access token in memory: each one must renew the session.
  await Promise.all([page.reload(), other.goto("/account")]);

  await expect(page.getByText(account.email)).toBeVisible();
  await expect(other.getByText(account.email)).toBeVisible();
  expect(new Set(sent).size, "each refresh token is sent once").toBe(2);
  // The API ends the session of a token sent twice: a third renewal proves that it lives on.
  await page.reload();
  await expect(page.getByText(account.email)).toBeVisible();
});

test("a logout in one tab logs out the other, and a login logs it in", async ({ page, context }) => {
  const account = await createAccount();
  await page.goto("/account");
  await logIn(page, account);
  await expect(page.getByText(account.email)).toBeVisible();
  const other = await context.newPage();
  await other.goto("/account");
  await expect(other.getByText(account.email)).toBeVisible();

  await other.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/login");

  await logIn(page, account);
  await expect(other).toHaveURL("/");
});

test("a session the API ends in one tab says why in the other", async ({ page, context }) => {
  const account = await createAccount();
  await page.goto("/account");
  await logIn(page, account);
  await expect(page.getByText(account.email)).toBeVisible();
  const other = await context.newPage();
  await other.route("**/users/me", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/problem+json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify({ status: 401, code: "user_session_ended" }),
    }),
  );

  await other.goto("/account");

  await expect(page.getByText("Your session has ended. Log in again to go on.")).toBeVisible();
  await expect(page).toHaveURL("/login?redirect=%2Faccount&ended=true");
});
