import { expect, test } from "./test.ts";

test("the page is sent with its security headers", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.headers()).toMatchObject({
    "content-security-policy":
      "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; " +
      "connect-src http://127.0.0.1:8010; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; " +
      "require-trusted-types-for 'script'",
    "referrer-policy": "no-referrer",
    "x-content-type-options": "nosniff",
    "cross-origin-opener-policy": "same-origin",
    "permissions-policy": "camera=(), geolocation=(), microphone=()",
  });
});

test("a script injected in the page does not run", async ({ page, violations }) => {
  await page.route("/", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace("</body>", "<script>document.title = 'stolen'</script></body>");
    await route.fulfill({ response, body });
  });

  await page.goto("/");

  await expect.poll(() => violations.splice(0)).toEqual(["script-src-elem inline"]);
  await expect(page).toHaveTitle("MuseFlow");
});

test("the page cannot send anything to another server", async ({ page, violations }) => {
  await page.goto("/");

  // Mailpit: a server that does answer, so that only the policy can stop the call.
  const sent = page.evaluate(() => fetch("http://127.0.0.1:8035/", { mode: "no-cors" }));

  await expect(sent).rejects.toThrow("Failed to fetch");
  await expect.poll(() => violations.splice(0)).toEqual(["connect-src http://127.0.0.1:8035/"]);
});

test("HTML built from a string is refused", async ({ page, violations }) => {
  await page.goto("/");

  const injected = page.evaluate(() => {
    document.body.innerHTML = "<img src=x onerror=alert(1)>";
  });

  await expect(injected).rejects.toThrow("TrustedHTML");
  await expect.poll(() => violations.splice(0)).toEqual(["require-trusted-types-for trusted-types-sink"]);
});
