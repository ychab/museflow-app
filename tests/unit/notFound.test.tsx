import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";

import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { openApp } from "./app.tsx";

test.each([
  {
    language: "en",
    title: "This page does not exist",
    text: "The address may be mistyped, or the link too old.",
    link: "Go to the home page",
  },
  {
    language: "fr",
    title: "Cette page n'existe pas",
    text: "L'adresse contient peut-être une erreur, ou le lien est trop ancien.",
    link: "Aller à l'accueil",
  },
  {
    language: "es",
    title: "Esta página no existe",
    text: "Puede que la dirección esté mal escrita o que el enlace sea demasiado antiguo.",
    link: "Ir a la página de inicio",
  },
])("an unknown address says the page does not exist, in $language", async ({ language, title, text, link }) => {
  await i18n.changeLanguage(language);

  openApp("/nothing-here");

  expect(await screen.findByRole("heading", { name: title })).toBeVisible();
  expect(screen.getByText(text)).toBeVisible();
  expect(screen.getByRole("link", { name: link })).toBeVisible();
  expect(document.title).toBe(`${title} · MuseFlow`);
});

test("a logged-in user who opens an unknown address goes back to Discover", async () => {
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
  const router = openApp("/nothing-here");

  expect(await screen.findByRole("heading", { name: "This page does not exist" })).toBeVisible();
  fireEvent.click(await screen.findByRole("link", { name: "Go to the home page" }));

  expect(await screen.findByRole("heading", { name: "Your listening leads you to new artists." })).toBeVisible();
  await waitFor(() => expect(router.state.location.href).toBe("/"));
});
