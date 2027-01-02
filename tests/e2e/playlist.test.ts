import { createAccount } from "./backend.ts";
import { expect, test } from "./test.ts";

// The fictional history of the backend, at the commit the app targets.
const HISTORY = ".e2e/museflow/e2e/assets/streaming-history.zip";

type Job = { kind: string };

/** The playlist's job, as if it still ran. */
const running = (job: Job) =>
  job.kind === "playlist_discovery_create" ? { ...job, status: "running", result: null, error: null } : job;

test("a user asks for a playlist, reloads while it is made, and reads it", async ({ page }) => {
  // Three jobs of the stack, an import, a build and a playlist, do not fit in the default time.
  test.setTimeout(180_000);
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
  // The fake AI is quick: the list and the job say that it still runs, until the making has been seen.
  await page.route("**/api/v1/jobs**", async (route) => {
    const response = await route.fetch();
    const body = (await response.json()) as Job & { items?: Job[] };
    await route.fulfill({ response, json: body.items ? { ...body, items: body.items.map(running) } : running(body) });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: /Create the playlist/ }).click();

  await expect(page).toHaveURL(/\/playlists\/new\/[\da-f-]{36}$/);
  await expect(page.getByRole("progressbar")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("progressbar")).toBeVisible();
  // Under Reduce Motion, nothing moves.
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.unroute("**/api/v1/jobs**");
  await page.getByRole("link", { name: "Open the playlist" }).click({ timeout: 60_000 });
  await expect(page).toHaveURL(/\/playlists\/[\da-f-]{36}$/);
  await expect(page.getByRole("heading", { level: 1, name: "Night Harbour" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Glass Meridian" })).toContainText("to rate");
  await expect(page.getByRole("link", { name: /Open in Spotify/ })).toHaveAttribute("href", /^https:\/\/open\.spotify/);
  await page.getByText("Why these tracks?").click();
  await expect(page.getByText(/warm, nocturnal sounds/)).toBeVisible();
  // The covers come after the list, and the policy lets them in.
  await expect
    .poll(() =>
      page
        .getByRole("presentation")
        .evaluateAll((images) => (images as HTMLImageElement[]).filter((image) => image.naturalWidth > 0).length),
    )
    .toBeGreaterThan(1);
  // The colour of the band is all that says the genre: its style is read, then again for the same playlist without one.
  const band = page.getByRole("banner");
  const colour = () => band.evaluate((header) => getComputedStyle(header).backgroundColor);
  const ofItsGenre = await colour();
  await page.route("**/api/v1/playlists/*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: { ...((await response.json()) as object), dominant_genre: null } });
  });
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Night Harbour" })).toBeVisible();
  expect(await colour()).not.toBe(ofItsGenre);
});
