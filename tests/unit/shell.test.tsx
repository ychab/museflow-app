import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { i18n } from "../../src/i18n/i18n.ts";
import { openApp } from "./app.tsx";

test.each([
  { browser: ["fr-CA", "en"], lang: "fr", tagline: "Vos écoutes vous mènent à de nouveaux artistes." },
  { browser: ["en-US"], lang: "en", tagline: "Your listening leads you to new artists." },
  { browser: ["es-MX"], lang: "es", tagline: "Tus escuchas te llevan a nuevos artistas." },
  { browser: ["de-DE"], lang: "en", tagline: "Your listening leads you to new artists." },
])("a browser in $browser reads the shell in $lang", async ({ browser, lang, tagline }) => {
  // The languages the browser says it speaks. The app is then asked to choose again, as when it starts.
  vi.spyOn(navigator, "languages", "get").mockReturnValue(browser);
  await i18n.changeLanguage();

  openApp("/");

  expect(await screen.findByText(tagline)).toBeVisible();
  expect(document.documentElement).toHaveAttribute("lang", lang);
});

test("an app opened without a network says so at once", async () => {
  // What the browser says of the device, as when the app starts in a tunnel.
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);

  openApp("/login");

  expect(await screen.findByText("You are offline. Check your connection.")).toBeVisible();
});
