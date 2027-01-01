import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";

import { closeSession, openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { openApp } from "./app.tsx";

beforeEach(async () => {
  closeSession();
  await i18n.changeLanguage("en");
});

test.each([
  {
    language: "fr",
    title: "Vos données",
    ai: "Une IA lit vos écoutes",
    how: "demandez-le à la personne qui vous a donné accès.",
    remains: "leur nom reste dans le catalogue commun, sans lien avec votre compte.",
    back: "Créer un compte",
  },
  {
    language: "en",
    title: "Your data",
    ai: "An AI reads what you listen to",
    how: "ask the person who gave you access.",
    remains: "their names stay in the shared catalogue, with no link to your account.",
    back: "Create an account",
  },
  {
    language: "es",
    title: "Tus datos",
    ai: "Una IA lee tus escuchas",
    how: "pídeselo a la persona que te dio acceso.",
    remains: "su nombre se queda en el catálogo común, sin relación con tu cuenta.",
    back: "Crear una cuenta",
  },
])(
  "in $language, the page says an AI reads the history, how to delete the account and what stays",
  async ({ language, title, ai, how, remains, back }) => {
    await i18n.changeLanguage(language);

    openApp("/privacy");

    expect(await screen.findByRole("heading", { name: title })).toBeVisible();
    expect(screen.getByRole("heading", { name: ai })).toBeVisible();
    // Folded, but there: jsdom reads what a click would unfold.
    expect(screen.getByText(how, { exact: false })).toBeInTheDocument();
    expect(screen.getByText(remains, { exact: false })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: back })).toBeVisible();
    expect(document.title).toBe(`${title} · MuseFlow`);
  },
);

test("a session that ends while the page is read leaves it there, without the entries", async () => {
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
  const router = openApp("/privacy");
  expect(await screen.findByRole("navigation", { name: "Main menu" })).toBeVisible();

  // As a logout in another tab would.
  closeSession();

  await waitFor(() => expect(screen.queryByRole("navigation", { name: "Main menu" })).not.toBeInTheDocument());
  expect(screen.getByRole("heading", { name: "Your data" })).toBeVisible();
  fireEvent.click(screen.getByRole("link", { name: "Create an account" }));
  expect(await screen.findByRole("button", { name: "Get the link" })).toBeVisible();
  expect(router.state.location.pathname).toBe("/register");
});
