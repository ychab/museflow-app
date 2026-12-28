import { fireEvent, screen, waitFor } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";
import { deferred } from "./deferred.ts";

beforeEach(async () => {
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
});

test("an account that cannot load says so, and can be asked again", async () => {
  serve(defineFixture("userMeGet", respond(403, problem(403, "account_inactive"))));
  openApp("/account");
  expect(await screen.findByRole("alert")).toHaveTextContent("This account is disabled. Please contact the team.");

  serve(defineFixture("userMeGet", { email: "ada@example.com" }));
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByText("ada@example.com")).toBeVisible();
});

test.each([
  { language: "en", text: "This account is disabled. Please contact the team." },
  { language: "fr", text: "Ce compte est désactivé. Veuillez contacter l'équipe." },
  { language: "es", text: "Esta cuenta está desactivada. Ponte en contacto con el equipo." },
])("a disabled account says to contact the team, in $language", async ({ language, text }) => {
  await i18n.changeLanguage(language);
  serve(defineFixture("userMeGet", respond(403, problem(403, "account_inactive"))));

  openApp("/account");

  expect(await screen.findByRole("alert")).toHaveTextContent(text);
});

test("a logout the API does not hear still leaves this device", async () => {
  serve(defineFixture("userMeGet", { email: "ada@example.com" }));
  server.use(mock.post("http://api.test/api/v1/users/logout", () => HttpResponse.error()));
  const router = openApp("/account");

  fireEvent.click(await screen.findByRole("button", { name: "Log out" }));

  await waitFor(() => expect(router.state.location.href).toBe("/login"));
  expect(localStorage.getItem("museflow.refreshToken")).toBeNull();
});

test("a logout ends the session on the server too", async () => {
  serve(defineFixture("userMeGet", { email: "ada@example.com" }));
  const sent: (string | null)[] = [];
  server.use(
    mock.post("http://api.test/api/v1/users/logout", ({ request }) => {
      sent.push(request.headers.get("Authorization"));
      return new HttpResponse(null, { status: 204 });
    }),
  );
  const router = openApp("/account");

  fireEvent.click(await screen.findByRole("button", { name: "Log out" }));

  await waitFor(() => expect(router.state.location.href).toBe("/login"));
  expect(sent).toEqual(["Bearer a"]);
});

test("a logout does not wait for an API that never answers", async () => {
  serve(defineFixture("userMeGet", { email: "ada@example.com" }));
  server.use(mock.post("http://api.test/api/v1/users/logout", () => new Promise<never>(() => undefined)));
  const router = openApp("/account");
  const button = await screen.findByRole("button", { name: "Log out" });
  // The delay the app gives the API is over as soon as it starts, as if the user had waited it out.
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());

  fireEvent.click(button);

  await waitFor(() => expect(router.state.location.href).toBe("/login"));
  expect(timeout).toHaveBeenCalledWith(5000);
  expect(localStorage.getItem("museflow.refreshToken")).toBeNull();
});

test("another user who logs in never sees the data of the former one", async () => {
  serve(defineFixture("userMeGet", { email: "ada@example.com" }));
  openApp("/account");
  expect(await screen.findByText("ada@example.com")).toBeVisible();

  serve(defineFixture("userMeGet", { email: "grace@example.com" }));
  await openSession({ access_token: "b", refresh_token: "s", expires_in: 900 });

  expect(await screen.findByText("grace@example.com")).toBeVisible();
  expect(screen.queryByText("ada@example.com")).not.toBeInTheDocument();
});

test("a logout that waits says so", async () => {
  serve(defineFixture("userMeGet", { email: "ada@example.com" }));
  // An API that never answers, so that the wait stays on the screen.
  server.use(mock.post("http://api.test/api/v1/users/logout", () => new Promise<never>(() => undefined)));
  openApp("/account");
  const button = await screen.findByRole("button", { name: "Log out" });

  fireEvent.click(button);

  await waitFor(() => expect(button).toHaveAccessibleName("One moment…"));
  expect(button).toBeDisabled();
});

test("a logout that must renew its token first still leaves this device after 5 s", async () => {
  // Expires in 0 s: the access token has to be renewed before any call.
  await openSession({ access_token: "expired", refresh_token: "r", expires_in: 0 });
  const renewal = deferred();
  server.use(
    mock.post("http://api.test/api/v1/users/token/refresh", async () => {
      await renewal.promise;
      return HttpResponse.json({ access_token: "new", refresh_token: "new", expires_in: 900 });
    }),
    mock.get("http://api.test/api/v1/users/me", () => HttpResponse.error()),
  );
  const router = openApp("/account");
  const button = await screen.findByRole("button", { name: "Log out" });
  // The test says when the 5 s of the logout are over. The other delays of the app, as the one of the renewal, stay real.
  const deadline = new AbortController();
  const timeout = AbortSignal.timeout.bind(AbortSignal);
  const spy = vi
    .spyOn(AbortSignal, "timeout")
    .mockImplementation((ms) => (ms === 5000 ? deadline.signal : timeout(ms)));

  fireEvent.click(button);
  await waitFor(() => expect(spy).toHaveBeenCalledWith(5000));
  deadline.abort();

  await waitFor(() => expect(router.state.location.href).toBe("/login"));
  expect(localStorage.getItem("museflow.refreshToken")).toBeNull();

  // The renewal ends after all: it must not bring the session back.
  renewal.resolve();
  // Free once the renewal is over.
  await navigator.locks.request("museflow.session", () => undefined);
  expect(localStorage.getItem("museflow.refreshToken")).toBeNull();
});

test("a session another tab saw end says why, and leads back to the screen", async () => {
  serve(defineFixture("userMeGet", { email: "ada@example.com" }));
  const router = openApp("/account");
  expect(await screen.findByText("ada@example.com")).toBeVisible();

  // What the other tab writes, and what the browser tells this one.
  localStorage.setItem("museflow.loggedOutBecause", "ended");
  localStorage.removeItem("museflow.refreshToken");
  dispatchEvent(new StorageEvent("storage", { key: "museflow.refreshToken", oldValue: "r", newValue: null }));

  expect(await screen.findByText("Your session has ended. Log in again to go on.")).toBeVisible();
  expect(router.state.location.href).toBe("/login?redirect=%2Faccount&ended=true");
});
