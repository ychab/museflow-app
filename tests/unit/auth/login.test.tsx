import { fireEvent, screen, waitFor } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { ProblemCode } from "../../../src/api/generated/museflow.schemas.ts";
import { closeSession, openSession } from "../../../src/api/session.ts";
import { i18n } from "../../../src/i18n/i18n.ts";
import { createQueryClient } from "../../../src/queryClient.ts";
import { defineFixture, respond } from "../api/generated/index.fixtures.ts";
import { problem } from "../api/problem.ts";
import { serve, server } from "../api/server.ts";
import { openApp } from "../app.tsx";

afterEach(() => {
  vi.restoreAllMocks();
});

beforeEach(async () => {
  closeSession();
  await i18n.changeLanguage("en");
});

async function logIn({ email, password }: { email: string; password: string }) {
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
}

test("an empty field is refused under it, in the app's language, without a call", async () => {
  let calls = 0;
  server.use(
    mock.post("http://api.test/api/v1/users/login", () => {
      calls += 1;
      return HttpResponse.error();
    }),
  );
  openApp("/login");

  fireEvent.click(await screen.findByRole("button", { name: "Log in" }));

  const email = screen.getByLabelText("Email");
  expect(email).toHaveFocus();
  expect(email).toBeInvalid();
  expect(email).toHaveAccessibleDescription("Enter an email address, such as you@example.com.");
  expect(screen.getByLabelText("Password")).toHaveAccessibleDescription("Enter your password.");
  expect(screen.getAllByRole("alert")).toHaveLength(2);

  // The one call is the form filled in: a call made by the first click would be here too by now.
  await logIn({ email: "ada@example.com", password: "a-password" });
  expect(await screen.findByText(/We cannot reach MuseFlow/)).toBeVisible();
  expect(calls).toBe(1);
});

test("the fields the API refuses are said under them, whatever the API calls them", async () => {
  serve(
    defineFixture(
      "userLogin",
      respond(422, problem(422, "validation_error", [{ loc: ["body", "username"] }, { loc: ["body", "password"] }])),
    ),
  );
  openApp("/login");

  await logIn({ email: "ada@example.com", password: "a-password" });

  await waitFor(() => expect(screen.getByLabelText("Email")).toBeInvalid());
  expect(screen.getByLabelText("Password")).toBeInvalid();
});

test("the password is forgotten with the login screen", async () => {
  server.use(
    mock.post("http://api.test/api/v1/users/login", () =>
      HttpResponse.json({ access_token: "a", refresh_token: "r", expires_in: 900 }),
    ),
  );
  const queryClient = createQueryClient();
  // A title the app has to replace: once it reads "MuseFlow", the login screen is there.
  document.title = "The former page";
  const router = openApp("/login", queryClient);
  await waitFor(() => expect(document.title).toBe("MuseFlow"));

  await logIn({ email: "ada@example.com", password: "a-password" });

  await waitFor(() => expect(router.state.location.href).toBe("/"));
  expect(await screen.findByRole("heading", { level: 1 })).toHaveFocus();
  // What was sent, the password included, is dropped one second after the screen: more than `waitFor` waits by default.
  await waitFor(() => expect(queryClient.getMutationCache().getAll()).toEqual([]), { timeout: 3000 });
});

test.each([
  { status: 401, code: ProblemCode.credentials_invalid, text: "The email or the password is wrong." },
  { status: 403, code: ProblemCode.account_inactive, text: "This account is disabled. Please contact the team." },
  {
    status: 503,
    code: ProblemCode.authentication_unavailable,
    text: "This is not possible right now. Try again in a moment.",
  },
  // A code the login has no text for.
  { status: 500, code: ProblemCode.unexpected, text: "Something went wrong on our side. Try again." },
])("a $status says what happened, and keeps what was typed", async ({ status, code, text }) => {
  server.use(
    mock.post("http://api.test/api/v1/users/login", () => HttpResponse.json(problem(status, code), { status })),
  );
  openApp("/login");

  await logIn({ email: "ada@example.com", password: "a-password" });

  expect(await screen.findByRole("alert")).toHaveTextContent(text);
  expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
});

test("too many attempts say how long to wait", async () => {
  serve(defineFixture("userLogin", respond(429, problem(429, "too_many_attempts"), { "Retry-After": "61" })));
  openApp("/login");

  await logIn({ email: "ada@example.com", password: "a-password" });

  expect(await screen.findByRole("alert")).toHaveTextContent("Too many attempts.Try again in 2 minutes.");
});

test("an API out of reach says to check the connection", async () => {
  server.use(mock.post("http://api.test/api/v1/users/login", () => HttpResponse.error()));
  openApp("/login");

  await logIn({ email: "ada@example.com", password: "a-password" });

  expect(await screen.findByRole("alert")).toHaveTextContent("We cannot reach MuseFlow.");
  // The device has a network: the banner has nothing to say.
  expect(screen.queryByText("You are offline. Check your connection.")).not.toBeInTheDocument();
});

test("an error page that is not the API's shows the general text", async () => {
  server.use(mock.post("http://api.test/api/v1/users/login", () => new HttpResponse(null, { status: 502 })));
  openApp("/login");

  await logIn({ email: "ada@example.com", password: "a-password" });

  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong on our side.");
});

test("a session the API ended leads to the login, which says why, then back to the screen", async () => {
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
  serve(defineFixture("userMeGet", respond(401, problem(401, "user_session_ended"))));

  const router = openApp("/account");

  expect(await screen.findByText("Your session has ended. Log in again to go on.")).toBeVisible();
  expect(router.state.location.href).toBe("/login?redirect=%2Faccount&ended=true");
});

test("a logged-in user has nothing to do on the login screen", async () => {
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });

  const router = openApp("/login");

  await waitFor(() => expect(router.state.location.href).toBe("/"));
});

test.each(["https://evil.example/", "//evil.example", "/\\evil.example", "/.//evil.example", "https://", "42"])(
  "a link to our login cannot send the user to %s",
  async (target) => {
    await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });

    const router = openApp(`/login?redirect=${encodeURIComponent(target)}`);

    await waitFor(() => expect(router.state.location.pathname).not.toBe("/login"));
    expect(router.state.location.href).toBe("/");
  },
);

test("a login that waits says so, to a screen reader too", async () => {
  // An API that never answers, so that the wait stays on the screen.
  server.use(mock.post("http://api.test/api/v1/users/login", () => new Promise<never>(() => undefined)));
  openApp("/login");

  // The label is there before the wait: a live region that arrives with its text is not announced.
  const label = await screen.findByText("Log in", { selector: "button span" });
  expect(label).toHaveAttribute("aria-live", "polite");

  await logIn({ email: "ada@example.com", password: "a-password" });

  await waitFor(() => expect(label).toHaveTextContent("One moment…"));
  expect(screen.getByRole("button", { name: "One moment…" })).toBeDisabled();
});

test("“Log in” cannot be pressed again while the app opens", async () => {
  server.use(
    mock.post("http://api.test/api/v1/users/login", () =>
      HttpResponse.json({ access_token: "a", refresh_token: "r", expires_in: 900 }),
    ),
  );
  const queryClient = createQueryClient();
  const router = openApp("/login", queryClient);
  const button = await screen.findByRole("button", { name: "Log in" });
  // Keeps the screen in place once logged in, as a slow loading of the next one would: the guards are not asked again.
  vi.spyOn(router, "invalidate").mockResolvedValue();

  await logIn({ email: "ada@example.com", password: "a-password" });
  // Waits until the app is done sending. `waitFor` then lets the screen be drawn once more before it returns: a button
  // that comes back too early is back by now.
  await waitFor(() => expect(queryClient.getMutationCache().getAll()[0]?.state.status).toBe("success"));

  expect(button).toBeDisabled();
  expect(localStorage.getItem("museflow.refreshToken")).toBe("r");
});

test("a wait that the API gives as a date is said in minutes", async () => {
  // The clock stands still, ninety seconds before that date.
  vi.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-01T11:58:30Z"));
  serve(
    defineFixture(
      "userLogin",
      respond(429, problem(429, "too_many_attempts"), { "Retry-After": "Fri, 01 Jan 2027 12:00:00 GMT" }),
    ),
  );
  openApp("/login");

  await logIn({ email: "ada@example.com", password: "a-password" });

  expect(await screen.findByRole("alert")).toHaveTextContent("Try again in 2 minutes.");
});
