import { randomUUID } from "node:crypto";

import { API_URL, lastEmailLink } from "./backend.ts";
import { expect, test } from "./test.ts";

test("a page of the app may call the API, whose emails link back to the app", async ({ page }) => {
  const email = `ada-${randomUUID()}@example.com`;
  await page.goto("/");

  // From the page, not from Node.js: only a browser applies CORS.
  const status = await page.evaluate(
    async ([url, body]) => {
      const headers = { "Content-Type": "application/json" };
      return (await fetch(url, { method: "POST", headers, body })).status;
    },
    [`${API_URL}/users/register`, JSON.stringify({ email, locale: "fr" })] as const,
  );

  expect(status).toBe(202);
  expect(await lastEmailLink(email)).toMatch(/^http:\/\/127\.0\.0\.1:3000\/register\/confirm#token=\S+$/);
});
