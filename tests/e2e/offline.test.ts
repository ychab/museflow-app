import { expect, test } from "./test.ts";

test("a visitor who loses the network is told at the top of the screen, until it is back", async ({
  page,
  context,
}) => {
  const banner = page.getByText("You are offline. Check your connection.");
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await expect(banner).toBeHidden();
  // The region a screen reader listens to is there before there is anything to say.
  const region = page.getByRole("status");
  await expect(region).toBeAttached();
  await expect(region).toBeEmpty();

  await context.setOffline(true);

  await expect(region).toContainText("You are offline. Check your connection.");
  expect((await banner.boundingBox())?.y).toBe(0);

  // On a short window, the banner stays at the top, and does not cover the field the keyboard goes to.
  await page.setViewportSize({ width: 320, height: 300 });
  const email = page.getByLabel("Email");
  await email.evaluate((field) => {
    scrollTo(0, scrollY + field.getBoundingClientRect().top);
  });
  expect((await banner.boundingBox())?.y).toBe(0);
  await email.focus();
  const covered = await banner.boundingBox();
  expect((await email.boundingBox())?.y).toBeGreaterThanOrEqual(covered?.height ?? Infinity);

  await context.setOffline(false);

  await expect(banner).toBeHidden();
});

test("a screen never opened, asked for offline, says it did not load, and opens once the network is back", async ({
  page,
  context,
}) => {
  const failed = page.getByRole("heading", { name: "This screen did not load" });
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await context.setOffline(true);

  await page.getByRole("link", { name: "Create an account" }).click();

  await expect(failed).toBeVisible();
  await expect(failed).toBeFocused();
  await expect(page.getByText("Check your connection, then try again.")).toBeVisible();
  await expect(page.getByText("You are offline. Check your connection.")).toBeVisible();

  // Too early: the app stays on screen, and the page is not asked for again.
  const pagesAsked: string[] = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest()) pagesAsked.push(request.url());
  });
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(failed).toBeVisible();
  expect(pagesAsked).toEqual([]);

  await context.setOffline(false);
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(page.getByRole("heading", { name: "Create an account" })).toBeVisible();
});

test("a screen given up offline opens at the next visit, once the network is back", async ({ page, context }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page.getByRole("heading", { name: "This screen did not load" })).toBeVisible();

  await page.goBack();
  await context.setOffline(false);
  await page.getByRole("link", { name: "Create an account" }).click();

  await expect(page.getByRole("heading", { name: "Create an account" })).toBeVisible();
});

test("a screen whose file does not come once, as after a new version, opens by itself", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await page.route("**/assets/register.index-*.js", (route) => route.abort(), { times: 1 });

  await page.getByRole("link", { name: "Create an account" }).click();

  await expect(page.getByRole("heading", { name: "Create an account" })).toBeVisible();
});

test("a screen whose file never comes, with a network, says it did not load", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await page.route("**/assets/register.index-*.js", (route) => route.abort());

  await page.getByRole("link", { name: "Create an account" }).click();

  await expect(page.getByRole("heading", { name: "This screen did not load" })).toBeVisible();
  await expect(page.getByText("Check your connection, then try again.")).toBeVisible();
});
