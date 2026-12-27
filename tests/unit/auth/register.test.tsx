import { fireEvent, screen, waitFor } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test } from "vitest";

import { ProblemCode } from "../../../src/api/generated/museflow.schemas.ts";
import { closeSession, openSession } from "../../../src/api/session.ts";
import { forgetLinkToken } from "../../../src/features/auth/data/linkToken.ts";
import { i18n } from "../../../src/i18n/i18n.ts";
import { defineFixture, respond } from "../api/generated/index.fixtures.ts";
import { problem } from "../api/problem.ts";
import { serve, server } from "../api/server.ts";
import { openApp } from "../app.tsx";

const CONFIRM = "http://api.test/api/v1/users/register/confirm";

beforeEach(async () => {
  await closeSession();
  forgetLinkToken();
  await i18n.changeLanguage("en");
});

async function askForTheLink() {
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: "ada@example.com" } });
  fireEvent.click(screen.getByRole("button", { name: "Get the link" }));
}

async function chooseAPassword() {
  fireEvent.change(await screen.findByLabelText("Password"), { target: { value: "a-password" } });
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

  await askForTheLink();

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
  await askForTheLink();

  fireEvent.click(await screen.findByRole("button", { name: "Send the email again" }));
  expect(await screen.findByText("Sent again. Only the latest link works.")).toBeVisible();

  serve(defineFixture("userRegister", respond(503, problem(503, "email_unavailable"))));
  fireEvent.click(screen.getByRole("button", { name: "Send the email again" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("The email could not be sent.");
});

test.each(["Back", "Change the address"])("%s leads back to the form, the address kept", async (name) => {
  serve(defineFixture("userRegister", {}));
  openApp("/register");
  await askForTheLink();

  fireEvent.click(await screen.findByRole("button", { name }));

  expect(screen.getByRole("heading", { name: "Create an account" })).toHaveFocus();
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

  await chooseAPassword();

  expect(await screen.findByRole("alert")).toHaveTextContent(text);
  expect(screen.getByRole("link", { name: next })).toBeVisible();
});

test("a damaged link is a link that no longer works", async () => {
  serve(
    defineFixture("userRegisterConfirm", respond(422, problem(422, "validation_error", [{ loc: ["body", "token"] }]))),
  );
  openApp("/register/confirm#token=a-secret");

  await chooseAPassword();

  expect(await screen.findByRole("alert")).toHaveTextContent("This link no longer works");
  expect(screen.getByRole("link", { name: "Get a new link" })).toBeVisible();
});

test("a refused value the form does not show is said above the button", async () => {
  serve(defineFixture("userRegister", respond(422, problem(422, "validation_error", [{ loc: ["body", "locale"] }]))));
  openApp("/register");

  await askForTheLink();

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

  await chooseAPassword();

  await waitFor(() => expect(router.state.location.href).toBe("/"));
  expect(localStorage.getItem("museflow.refreshToken")).toBe("new");
});
