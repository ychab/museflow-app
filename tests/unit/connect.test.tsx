import { fireEvent, screen, waitFor } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";

const API = "http://api.test/api/v1";

/** An account whose Spotify is not connected. */
const notConnected = defineFixture("userMeGet", { email: "ada@example.com", providers: [] });

/** Keeps the browser on the page, and says where the app wanted to send it. */
function watchLeaving() {
  const assign = vi.fn<(address: string) => void>();
  vi.stubGlobal("location", { origin: location.origin, assign });
  return assign;
}

beforeEach(async () => {
  vi.unstubAllGlobals();
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
});

test.each(["/", "/rate", "/profile", "/account", "/budget"])(
  "a user without Spotify who opens %s lands on the connection",
  async (address) => {
    serve(notConnected);

    const router = openApp(address);

    expect(await screen.findByRole("heading", { name: "Connect Spotify" })).toBeVisible();
    expect(router.state.location.href).toBe("/connect");
  },
);

test("an account that names no provider has not connected Spotify", async () => {
  server.use(mock.get(`${API}/users/me`, () => HttpResponse.json({ email: "ada@example.com" })));

  openApp("/");

  expect(await screen.findByRole("heading", { name: "Connect Spotify" })).toBeVisible();
});

test("a user without Spotify may still read what happens to their data", async () => {
  serve(notConnected);

  const router = openApp("/privacy");

  expect(await screen.findByRole("heading", { name: "Your data" })).toBeVisible();
  expect(router.state.location.href).toBe("/privacy");
});

test("a user without Spotify may log out", async () => {
  serve(notConnected);
  server.use(mock.post(`${API}/users/logout`, () => new HttpResponse(null, { status: 204 })));
  const router = openApp("/connect");

  fireEvent.click(await screen.findByRole("button", { name: "Log out" }));

  await waitFor(() => expect(router.state.location.href).toBe("/login"));
});

test.each(["https://accounts.spotify.com/authorize", "http://127.0.0.1:8090/spotify/authorize"])(
  "the address %s is opened",
  async (address) => {
    const assign = watchLeaving();
    serve(defineFixture("providerConnect", { authorization_url: address }));
    openApp("/connect");

    fireEvent.click(await screen.findByRole("button", { name: "Continue to Spotify" }));

    await waitFor(() => expect(assign).toHaveBeenCalledWith(address));
    expect(screen.getByRole("button", { name: "One moment…" })).toBeDisabled();
  },
);

test.each(["http://accounts.spotify.com/authorize", "javascript:alert(1)", "/authorize"])(
  "the address %s is not opened, and the screen says something went wrong",
  async (address) => {
    const assign = watchLeaving();
    serve(defineFixture("providerConnect", { authorization_url: address }));
    openApp("/connect");

    fireEvent.click(await screen.findByRole("button", { name: "Continue to Spotify" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong on our side. Try again.");
    expect(assign).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
  },
);

test("a connection that cannot start says why above the button, which stays usable", async () => {
  server.use(mock.post(`${API}/spotify/connect`, () => HttpResponse.error()));
  // Even after a failed one, only the latest failure shows.
  openApp("/connect?failed=oauth_state_invalid");

  fireEvent.click(await screen.findByRole("button", { name: "Try again" }));

  expect(await screen.findByText(/We cannot reach MuseFlow/)).toBeVisible();
  expect(screen.getAllByRole("alert")).toHaveLength(1);
  expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
});

test("a user who comes back from Spotify with the Back button can press the button again", async () => {
  watchLeaving();
  serve(defineFixture("providerConnect", { authorization_url: "https://accounts.spotify.com/authorize" }));
  openApp("/connect");
  fireEvent.click(await screen.findByRole("button", { name: "Continue to Spotify" }));
  expect(await screen.findByRole("button", { name: "One moment…" })).toBeDisabled();

  // The first showing of a page, then the browser restoring it from its memory.
  dispatchEvent(new PageTransitionEvent("pageshow", { persisted: false }));
  expect(screen.getByRole("button", { name: "One moment…" })).toBeDisabled();
  dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));

  expect(await screen.findByRole("button", { name: "Continue to Spotify" })).toBeEnabled();
});

test("the code and the state are sent once, and never stay in the address", async () => {
  const sent: unknown[] = [];
  server.use(
    mock.post(`${API}/spotify/connect/complete`, async ({ request }) => {
      sent.push(await request.json());
      return HttpResponse.json({ message: "linked" });
    }),
  );

  const router = openApp("/spotify/callback?code=the-code&state=the-state");

  expect(await screen.findByRole("heading", { name: "Discover" })).toBeVisible();
  expect(router.state.location.href).toBe("/");
  expect(sent).toEqual([{ code: "the-code", state: "the-state" }]);
});

test("the code is sent once, even under `pnpm dev`, which mounts each screen twice", async () => {
  let sent = 0;
  server.use(
    mock.post(`${API}/spotify/connect/complete`, () => {
      sent += 1;
      return HttpResponse.json({ message: "linked" });
    }),
  );

  openApp("/spotify/callback?code=the-code&state=the-state", undefined, { isStrict: true });

  expect(await screen.findByRole("heading", { name: "Discover" })).toBeVisible();
  expect(sent).toBe(1);
});

test("a user whose session ended at Spotify logs in without the secrets in any address, then is connected", async () => {
  // What the browser tells this tab once the session has ended.
  localStorage.setItem("museflow.loggedOutBecause", "ended");
  localStorage.removeItem("museflow.refreshToken");
  dispatchEvent(new StorageEvent("storage", { key: "museflow.refreshToken", oldValue: "r", newValue: null }));
  serve(defineFixture("userLogin", { access_token: "b", refresh_token: "s", expires_in: 900 }));
  const sent: unknown[] = [];
  server.use(
    mock.post(`${API}/spotify/connect/complete`, async ({ request }) => {
      sent.push(await request.json());
      return HttpResponse.json({ message: "linked" });
    }),
  );
  const router = openApp("/spotify/callback?code=the-code&state=the-state");
  expect(await screen.findByLabelText("Password")).toBeVisible();
  expect(router.state.location.href).toBe("/login?redirect=%2Fspotify%2Fcallback&ended=true");

  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "a-password" } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));

  expect(await screen.findByRole("heading", { name: "Discover" })).toBeVisible();
  expect(sent).toEqual([{ code: "the-code", state: "the-state" }]);
});

test("the callback opened with nothing to send leads to Discover", async () => {
  const router = openApp("/spotify/callback");

  expect(await screen.findByRole("heading", { name: "Discover" })).toBeVisible();
  expect(router.state.location.href).toBe("/");
});

test.each(["?error=access_denied&state=the-state", "?code=the-code"])(
  "an answer of Spotify without an agreement (%s) is not sent to the API",
  async (query) => {
    const router = openApp(`/spotify/callback${query}`);

    expect(await screen.findByRole("alert")).toHaveTextContent("Access was refused or has expired.");
    expect(router.state.location.href).toBe("/connect?failed=oauth_state_invalid");
  },
);

test("a code Spotify refuses to exchange leads back to the connection", async () => {
  serve(
    defineFixture("providerConnectComplete", respond(400, problem(400, "oauth_code_exchange_failed"))),
    notConnected,
  );

  openApp("/spotify/callback?code=the-code&state=the-state");

  expect(await screen.findByRole("alert")).toHaveTextContent("Access was refused or has expired.");
  expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
});

test("an answer that makes no sense still leads back to the connection", async () => {
  server.use(mock.post(`${API}/spotify/connect/complete`, () => new HttpResponse("oops", { status: 500 })));

  openApp("/spotify/callback?code=the-code&state=the-state");

  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong on our side.");
});

test.each([
  { language: "en", title: "The connection did not go through", text: "Access was refused or has expired." },
  { language: "fr", title: "La connexion n'a pas abouti", text: "L'accord a été refusé ou a expiré." },
  { language: "es", title: "La conexión no se ha completado", text: "Has rechazado el permiso o ha caducado." },
])("a failed connection says so in $language", async ({ language, title, text }) => {
  await i18n.changeLanguage(language);

  openApp("/connect?failed=oauth_state_invalid");

  expect(await screen.findByRole("alert")).toHaveTextContent(title);
  expect(screen.getByRole("alert")).toHaveTextContent(text);
});
