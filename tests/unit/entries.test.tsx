import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";

import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { openApp } from "./app.tsx";

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

test.each([
  {
    language: "en",
    address: "/rate",
    entry: "Rate",
    title: "Nothing to rate yet",
    text: "You will rate here the tracks of your playlists, from 0 to 10. First, your Spotify history is missing.",
    button: "Import my history",
  },
  {
    language: "fr",
    address: "/rate",
    entry: "Noter",
    title: "Rien à noter pour l'instant",
    text: "Vous noterez ici les titres de vos playlists, de 0 à 10. Il vous manque d'abord votre historique Spotify.",
    button: "Importer mon historique",
  },
  {
    language: "es",
    address: "/rate",
    entry: "Puntuar",
    title: "Nada que puntuar por ahora",
    text: "Aquí puntuarás las canciones de tus playlists, de 0 a 10. Primero falta tu historial de Spotify.",
    button: "Importar mi historial",
  },
  {
    language: "en",
    address: "/profile",
    entry: "Profile",
    title: "Your musical portrait",
    text: "Your eras, your genres, the way your taste has moved. It is drawn from your Spotify history, which is still missing.",
    button: "Import my history",
  },
  {
    language: "fr",
    address: "/profile",
    entry: "Profil",
    title: "Votre portrait musical",
    text: "Vos époques, vos genres, la façon dont votre goût a bougé. Il se dessine à partir de votre historique Spotify, qui manque encore.",
    button: "Importer mon historique",
  },
  {
    language: "es",
    address: "/profile",
    entry: "Perfil",
    title: "Tu retrato musical",
    text: "Tus épocas, tus géneros, cómo ha cambiado tu gusto. Se dibuja a partir de tu historial de Spotify, que todavía falta.",
    button: "Importar mi historial",
  },
])("$address, with nothing to show, says what is missing, in $language", async (row) => {
  await i18n.changeLanguage(row.language);
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });

  openApp(row.address);

  expect(await screen.findByRole("heading", { level: 1, name: row.entry })).toBeVisible();
  expect(screen.getByRole("heading", { level: 2, name: row.title })).toBeVisible();
  expect(screen.getByText(row.text)).toBeVisible();
  expect(screen.getByRole("link", { name: row.button })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: row.entry })).toHaveAttribute("aria-current", "page");
});

test.each([
  { address: "/login", title: "the login", heading: "MuseFlow" },
  { address: "/register", title: "the registration", heading: "Create an account" },
])("$title shows no entries to a logged-out user", async ({ address, heading }) => {
  openApp(address);

  expect(await screen.findByRole("heading", { name: heading })).toBeVisible();
  expect(screen.queryByRole("navigation", { name: "Main menu" })).not.toBeInTheDocument();
});

test.each(["/nothing-here", "/account/nothing-here"])(
  "a logged-in user who opens %s, which does not exist, sees no entries",
  async (address) => {
    await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });

    openApp(address);

    expect(await screen.findByRole("heading", { name: "This page does not exist" })).toBeVisible();
    expect(screen.queryByRole("navigation", { name: "Main menu" })).not.toBeInTheDocument();
  },
);

test.each(["/rate", "/profile"])("a logged-out user who opens %s logs in first", async (address) => {
  const router = openApp(address);

  expect(await screen.findByRole("button", { name: "Log in" })).toBeVisible();
  expect(router.state.location.search).toEqual({ redirect: address });
});

test("the button of an empty screen leads to Discover", async () => {
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
  openApp("/profile");

  fireEvent.click(await screen.findByRole("link", { name: "Import my history" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Discover" })).toBeVisible();
});
