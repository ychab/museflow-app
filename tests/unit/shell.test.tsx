import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { i18n } from "../../src/i18n/i18n.ts";
import { createAppRouter } from "../../src/router.ts";

test.each([
  { browser: ["fr-CA", "en"], lang: "fr", tagline: "Vos écoutes vous mènent à de nouveaux artistes." },
  { browser: ["en-US"], lang: "en", tagline: "Your listening leads you to new artists." },
  { browser: ["es-MX"], lang: "es", tagline: "Tus escuchas te llevan a nuevos artistas." },
  { browser: ["de-DE"], lang: "en", tagline: "Your listening leads you to new artists." },
])("a browser in $browser reads the shell in $lang", async ({ browser, lang, tagline }) => {
  vi.spyOn(navigator, "languages", "get").mockReturnValue(browser);
  await i18n.changeLanguage();

  render(<RouterProvider router={createAppRouter(createMemoryHistory({ initialEntries: ["/"] }))} />);

  expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(tagline);
  expect(document.documentElement).toHaveAttribute("lang", lang);
});
