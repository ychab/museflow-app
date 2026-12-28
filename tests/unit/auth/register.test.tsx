import { fireEvent, screen, waitFor } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import { ProblemCode } from "../../../src/api/generated/museflow.schemas.ts";
import { closeSession, openSession } from "../../../src/api/session.ts";
import { forgetLinkToken, readLinkToken } from "../../../src/features/auth/data/linkToken.ts";
import { i18n } from "../../../src/i18n/i18n.ts";
import { createQueryClient } from "../../../src/queryClient.ts";
import { defineFixture, respond } from "../api/generated/index.fixtures.ts";
import { problem } from "../api/problem.ts";
import { serve, server } from "../api/server.ts";
import { openApp } from "../app.tsx";
import { deferred } from "../deferred.ts";

const CONFIRM = "http://api.test/api/v1/users/register/confirm";

beforeEach(async () => {
  closeSession();
  forgetLinkToken();
  await i18n.changeLanguage("en");
});

async function askForTheLink({ email }: { email: string }) {
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: email } });
  fireEvent.click(screen.getByRole("button", { name: "Get the link" }));
}

async function chooseAPassword({ password }: { password: string }) {
  fireEvent.change(await screen.findByLabelText("Password"), { target: { value: password } });
  fireEvent.click(screen.getByRole("button", { name: "Create my account" }));
}

test("an address the API refuses is said under the field", async () => {
  serve(
    defineFixture(
      "userRegister",
      respond(422, problem(422, "validation_error", [{ loc: ["body", "email"] }, { msg: "" }])),
    ),
  );
  openApp("/register");

  await askForTheLink({ email: "ada@example.com" });

  await waitFor(() => expect(screen.getByLabelText("Email")).toBeInvalid());
  expect(screen.getByRole("alert")).toHaveTextContent("Enter an email address");
});

test("the language chosen is the app's, the account's, and stays on this device", async () => {
  let sent: unknown;
  server.use(
    mock.post("http://api.test/api/v1/users/register", async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json({}, { status: 202 });
    }),
  );
  openApp("/register");

  const picker = await screen.findByLabelText("Language");
  picker.focus();
  fireEvent.change(picker, { target: { value: "fr" } });
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: "ada@example.com" } });
  await waitFor(() => expect(document.title).toBe("Créer un compte · MuseFlow"));
  expect(picker).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Recevoir le lien" }));

  expect(await screen.findByRole("heading", { name: "Regardez vos emails" })).toBeVisible();
  expect(sent).toEqual({ email: "ada@example.com", locale: "fr" });
  // As at the next visit: the app looks again for the language to speak.
  await i18n.changeLanguage();
  expect(i18n.resolvedLanguage).toBe("fr");
});

test("an app whose language is not loaded registers in English", async () => {
  // i18next's own code to show the keys in place of the texts.
  await i18n.changeLanguage("cimode");
  let sent: unknown;
  server.use(
    mock.post("http://api.test/api/v1/users/register", async ({ request }) => {
      sent = await request.json();
      return HttpResponse.json({}, { status: 202 });
    }),
  );
  openApp("/register");

  fireEvent.change(await screen.findByLabelText("field.email.label"), { target: { value: "ada@example.com" } });
  fireEvent.click(screen.getByRole("button", { name: "register.submit" }));

  await waitFor(() => expect(sent).toEqual({ email: "ada@example.com", locale: "en" }));
});

test("the email can be sent again, until the API refuses", async () => {
  serve(defineFixture("userRegister", {}));
  openApp("/register");
  await askForTheLink({ email: "ada@example.com" });

  fireEvent.click(await screen.findByRole("button", { name: "Send the email again" }));
  expect(await screen.findByText("Sent again. Only the latest link works.")).toBeVisible();

  serve(defineFixture("userRegister", respond(503, problem(503, "email_unavailable"))));
  fireEvent.click(screen.getByRole("button", { name: "Send the email again" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("The email could not be sent.");
});

test.each(["Back", "Change the address"])("%s leads back to the form, the address kept", async (name) => {
  serve(defineFixture("userRegister", {}));
  openApp("/register");
  await askForTheLink({ email: "ada@example.com" });

  fireEvent.click(await screen.findByRole("button", { name }));

  expect(await screen.findByRole("heading", { name: "Create an account" })).toHaveFocus();
  expect(document.title).toBe("Create an account · MuseFlow");
  expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
});

test("the confirmation page without its link says to open it again", async () => {
  openApp("/register/confirm");

  expect(await screen.findByRole("heading", { name: "Open the link again" })).toBeVisible();
});

test.each([
  { status: 400, code: ProblemCode.link_invalid, text: "This link no longer works", next: "Get a new link" },
  { status: 409, code: ProblemCode.email_taken, text: "This address already has an account.", next: "Log in" },
])("a $code offers the way out", async ({ status, code, text, next }) => {
  server.use(mock.post(CONFIRM, () => HttpResponse.json(problem(status, code), { status })));
  openApp("/register/confirm#token=a-secret");

  await chooseAPassword({ password: "a-password" });

  expect(await screen.findByRole("alert")).toHaveTextContent(text);
  expect(screen.getByRole("link", { name: next })).toBeVisible();
});

test("a damaged link is a link that no longer works", async () => {
  serve(
    defineFixture("userRegisterConfirm", respond(422, problem(422, "validation_error", [{ loc: ["body", "token"] }]))),
  );
  openApp("/register/confirm#token=a-secret");

  await chooseAPassword({ password: "a-password" });

  expect(await screen.findByRole("alert")).toHaveTextContent("This link no longer works");
  expect(screen.getByRole("link", { name: "Get a new link" })).toBeVisible();
});

test("a refused value the form does not show is said above the button", async () => {
  serve(defineFixture("userRegister", respond(422, problem(422, "validation_error", [{ loc: ["body", "locale"] }]))));
  openApp("/register");

  await askForTheLink({ email: "ada@example.com" });

  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong on our side.");
});

test("a link opened while logged in replaces the session", async () => {
  await openSession({ access_token: "former", refresh_token: "former", expires_in: 900 });
  server.use(
    mock.post(CONFIRM, () =>
      HttpResponse.json({ access_token: "new", refresh_token: "new", expires_in: 900 }, { status: 201 }),
    ),
  );
  const router = openApp("/register/confirm#token=a-secret");

  await chooseAPassword({ password: "a-password" });

  await waitFor(() => expect(router.state.location.href).toBe("/"));
  expect(localStorage.getItem("museflow.refreshToken")).toBe("new");
});

test("sending the email again says it waits", async () => {
  serve(defineFixture("userRegister", {}));
  openApp("/register");
  await askForTheLink({ email: "ada@example.com" });
  const button = await screen.findByRole("button", { name: "Send the email again" });
  // From now on the API never answers, so that the wait stays on the screen.
  server.use(mock.post("http://api.test/api/v1/users/register", () => new Promise<never>(() => undefined)));

  fireEvent.click(button);

  await waitFor(() => expect(button).toHaveAccessibleName("One moment…"));
});

test("“Check your mailbox” has its own URL, without the address", async () => {
  serve(defineFixture("userRegister", {}));
  const router = openApp("/register");

  await askForTheLink({ email: "ada@example.com" });

  expect(await screen.findByText("ada@example.com")).toBeVisible();
  expect(router.state.location.href).toBe("/register/sent");
});

test("the browser's Back leads to the form, the address kept", async () => {
  serve(defineFixture("userRegister", {}));
  const router = openApp("/register");
  await askForTheLink({ email: "ada@example.com" });
  await screen.findByRole("heading", { name: "Check your mailbox" });

  router.history.back();

  await screen.findByRole("heading", { name: "Create an account" });
  expect(screen.getByLabelText("Email")).toHaveValue("ada@example.com");
});

test("“Check your mailbox” without an address leads to the form", async () => {
  const router = openApp("/register/sent");

  expect(await screen.findByRole("heading", { name: "Create an account" })).toBeVisible();
  expect(router.state.location.href).toBe("/register");
});

test("the confirmation page keeps its form while the app opens", async () => {
  const held = deferred();
  let lock: Promise<unknown> = Promise.resolve();
  server.use(
    mock.post(CONFIRM, async () => {
      // Holds the session back once the account is created, as a renewal of another tab would.
      await new Promise<void>((taken) => {
        lock = navigator.locks.request("museflow.session", () => {
          taken();
          return held.promise;
        });
      });
      return HttpResponse.json({ access_token: "new", refresh_token: "new", expires_in: 900 }, { status: 201 });
    }),
  );
  const router = openApp("/register/confirm#token=a-secret");
  await chooseAPassword({ password: "a-password" });
  await waitFor(() => expect(readLinkToken()).toBeNull());

  // Draws the screen again.
  await i18n.changeLanguage("fr");

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Choisissez un mot de passe");
  held.resolve();
  await lock;
  await waitFor(() => expect(router.state.location.href).toBe("/"));
});

test("a logged-in user has nothing to do on “Check your mailbox”", async () => {
  // A tab reloaded after another one opened a session: the address is still there.
  sessionStorage.setItem("museflow.sentAddress", "ada@example.com");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });

  const router = openApp("/register/sent");

  await waitFor(() => expect(router.state.location.href).toBe("/"));
});

test("the address typed is forgotten once someone logs in", async () => {
  serve(defineFixture("userRegister", {}));
  const router = openApp("/register");
  await askForTheLink({ email: "ada@example.com" });
  await screen.findByRole("heading", { name: "Check your mailbox" });
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
  await waitFor(() => expect(router.state.location.href).toBe("/"));
  closeSession();
  await waitFor(() => expect(router.state.location.href).toBe("/login"));

  // The next user of the device goes back in the history.
  router.history.back();

  await waitFor(() => expect(router.state.location.href).toBe("/register"));
  expect(await screen.findByLabelText("Email")).toHaveValue("");
});

test("“Get the link” cannot be pressed again while the next screen opens", async () => {
  serve(defineFixture("userRegister", {}));
  const queryClient = createQueryClient();
  const router = openApp("/register", queryClient);
  await screen.findByRole("heading", { name: "Create an account" });
  // Keeps the screen in place once the API has answered, as a slow loading of the next one would.
  const unblock = router.history.block({ blockerFn: () => true });
  const button = screen.getByRole("button", { name: "Get the link" });

  await askForTheLink({ email: "ada@example.com" });
  // Waits until the app is done sending. `waitFor` then lets the screen be drawn once more before it returns: a button
  // that comes back too early is back by now.
  await waitFor(() => expect(queryClient.getMutationCache().getAll()[0]?.state.status).toBe("success"));

  expect(button).toBeDisabled();
  unblock();
});

test("“Create my account” cannot send the used link again while the app opens", async () => {
  server.use(
    mock.post(CONFIRM, () =>
      HttpResponse.json({ access_token: "new", refresh_token: "new", expires_in: 900 }, { status: 201 }),
    ),
  );
  const queryClient = createQueryClient();
  const router = openApp("/register/confirm#token=a-secret", queryClient);
  await screen.findByRole("heading", { name: "Choose a password" });
  const button = screen.getByRole("button", { name: "Create my account" });
  // Keeps the screen in place once the account is created, as a slow loading of the next one would: the guards are not asked again.
  vi.spyOn(router, "invalidate").mockResolvedValue();

  await chooseAPassword({ password: "a-password" });
  // Waits until the app is done sending. `waitFor` then lets the screen be drawn once more before it returns: a button
  // that comes back too early is back by now.
  await waitFor(() => expect(queryClient.getMutationCache().getAll()[0]?.state.status).toBe("success"));

  expect(button).toBeDisabled();
  expect(localStorage.getItem("museflow.refreshToken")).toBe("new");
});

test.each(["/register", "/register/sent"])(
  "a link to %s cannot send a logged-in user to another site",
  async (path) => {
    await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });

    const router = openApp(`${path}?redirect=${encodeURIComponent("https://evil.example/")}`);

    await waitFor(() => expect(router.state.location.href).toBe("/"));
  },
);
