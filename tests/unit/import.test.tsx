// jsdom applies the CORS rules to a file that is sent, even to a mocked API. The page is given the API's origin, so that none
// applies: the e2e test sends a file from one origin to another, as the app does.
// @vitest-environment-options { "url": "http://api.test" }
import { act, fireEvent, screen } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import { closeSession, openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";
import { deferred } from "./deferred.ts";

const UPLOAD = "http://api.test/api/v1/tracks/streaming-history";
const CAN_CLOSE = "All good, you can close the app: the rest happens without you.";
const KEEP_OPEN = "Keep the app open until the file is sent.";

beforeEach(async () => {
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
  // The app renews the token before it sends a file.
  serve(
    defineFixture(
      "userTokenRefresh",
      respond(200, { access_token: "new", refresh_token: "r2", token_type: "bearer", expires_in: 900 }),
    ),
  );
});

const zip = (name = "my_spotify_data.zip") => new File(["fictional"], name, { type: "application/zip" });

/** A file of that size, without its bytes. */
function fileOfSize(bytes: number) {
  const file = zip();
  Object.defineProperty(file, "size", { value: bytes });
  return file;
}

async function chooseFile(file: File, button: RegExp = /Choose the ZIP file/) {
  fireEvent.change(await screen.findByLabelText(button), { target: { files: [file] } });
}

/** Answers the sendings when the test says, and counts them. */
function holdUpload() {
  const answer = deferred();
  const sent: Request[] = [];
  server.use(
    mock.post(UPLOAD, async ({ request }) => {
      sent.push(request.clone());
      await answer.promise;
      return HttpResponse.json({}, { status: 202 });
    }),
  );
  return { sent, accept: () => answer.resolve() };
}

/** The sendings as the browser makes them, to say how far they are: the mocked API never does. */
function watchSendings() {
  // The spy still sends, and keeps what each call was made on.
  const { mock: calls } = vi.spyOn(window.XMLHttpRequest.prototype, "send");
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- what `send` is called on: the type of the spy forgets it
  return calls.contexts as XMLHttpRequest[];
}

function progress(sending: XMLHttpRequest | undefined, percent: number, lengthComputable = true) {
  act(() => {
    sending?.upload.dispatchEvent(new ProgressEvent("progress", { lengthComputable, loaded: percent, total: 100 }));
  });
}

test.each([
  {
    status: 422,
    code: "history_files_not_found",
    title: "This file does not hold your listening",
    text: "Choose the “Extended streaming history” ZIP you got from Spotify, without unzipping it.",
  },
  {
    status: 415,
    code: "archive_invalid",
    title: "This file does not hold your listening",
    text: "This file is not a ZIP that can be read. Choose the one you got from Spotify, without unzipping it.",
  },
  {
    status: 422,
    code: "archive_empty",
    title: "This file does not hold your listening",
    text: "This ZIP is empty. Choose the one you got from Spotify, without unzipping it.",
  },
  {
    status: 413,
    code: "archive_too_large",
    title: "This file is too large",
    text: "Choose a file of 100 MB at most.",
  },
] as const)("a file the API refuses as $code can only be replaced by another", async (refusal) => {
  serve(defineFixture("trackStreamingHistoryImport", respond(refusal.status, problem(refusal.status, refusal.code))));
  openApp("/import");

  await chooseFile(zip());

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent(refusal.title);
  expect(alert).toHaveTextContent(refusal.text);
  expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  expect(screen.getByLabelText("Choose another file")).toBeInTheDocument();
});

test.each([
  {
    status: 409,
    code: "job_already_active",
    title: "An import is already running",
    text: "Wait for it to end, then try again.",
  },
  {
    status: 503,
    code: "storage_unavailable",
    title: "The file was not sent",
    text: "The file could not be stored, and no import started. Try again in a moment.",
  },
] as const)("after $code, the same file can be sent again, or another chosen", async (refusal) => {
  serve(defineFixture("trackStreamingHistoryImport", respond(refusal.status, problem(refusal.status, refusal.code))));
  openApp("/import");
  await chooseFile(zip());
  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent(refusal.title);
  expect(alert).toHaveTextContent(refusal.text);
  expect(screen.getByLabelText("Choose another file")).toBeInTheDocument();
  const upload = holdUpload();

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  await vi.waitFor(() => expect(upload.sent).toHaveLength(1));
  expect(await upload.sent[0]?.text()).toContain("fictional");
  // The button is gone with the error: the focus goes back to the file.
  expect(document.activeElement).toHaveTextContent("my_spotify_data.zip");
  upload.accept();
  expect(await screen.findByRole("link", { name: "Continue" })).toHaveAttribute("href", "/");
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("a network cut during the sending is said, and the file can be sent again", async () => {
  server.use(mock.post(UPLOAD, () => HttpResponse.error()));
  openApp("/import");

  await chooseFile(zip());

  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("The file was not sent");
  expect(alert).toHaveTextContent("We cannot reach MuseFlow. Check your connection, then try again.");
  expect(screen.getByLabelText("Choose another file")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
});

test("an error page that is not the API's, with no body, is said as a problem on our side", async () => {
  server.use(mock.post(UPLOAD, () => new HttpResponse(null, { status: 502 })));
  openApp("/import");

  await chooseFile(zip());

  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong on our side. Try again.");
});

test.each([
  { what: "a photo", file: new File(["x"], "holidays.jpg", { type: "image/jpeg" }), title: "does not hold" },
  { what: "a ZIP over 100 MB", file: fileOfSize(100 * 1024 * 1024 + 1), title: "is too large" },
])("$what is refused at once, without being sent", async ({ file, title }) => {
  const upload = holdUpload();
  openApp("/import");

  await chooseFile(file);

  expect(await screen.findByRole("alert")).toHaveTextContent(title);
  expect(screen.getByText(file.name)).toBeVisible();
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  expect(upload.sent).toHaveLength(0);
});

test.each([
  { what: "of exactly 100 MB", file: fileOfSize(100 * 1024 * 1024) },
  { what: "named .ZIP, with no type", file: new File(["x"], "DATA.ZIP") },
  { what: "with the type of a ZIP, and no extension", file: new File(["x"], "data", { type: "application/zip" }) },
])("a file $what is sent", async ({ file }) => {
  const upload = holdUpload();
  openApp("/import");

  await chooseFile(file);

  await vi.waitFor(() => expect(upload.sent).toHaveLength(1));
});

test("after a wrong file, another one can be chosen and is sent", async () => {
  const upload = holdUpload();
  openApp("/import");
  await chooseFile(new File(["x"], "holidays.jpg"));

  await chooseFile(zip(), /Choose another file/);

  expect(await screen.findByRole("progressbar", { name: "Sending the file" })).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  upload.accept();
  expect(await screen.findByRole("link", { name: "Continue" })).toBeVisible();
});

test("closing the choice of a file without choosing one changes nothing", async () => {
  openApp("/import");

  fireEvent.change(await screen.findByLabelText(/Choose the ZIP file/), { target: { files: [] } });

  expect(screen.getByLabelText(/Choose the ZIP file/)).toBeInTheDocument();
});

test("the chosen file has the focus, and a very small one is not said to be empty", async () => {
  holdUpload();
  openApp("/import");

  await chooseFile(zip());

  expect(await screen.findByRole("progressbar")).toBeVisible();
  expect(screen.getByText("0.1 MB · 0% sent")).toBeVisible();
  expect(document.activeElement).toHaveTextContent("my_spotify_data.zip");
});

test("the file goes with a token just renewed, and without its name", async () => {
  const upload = holdUpload();
  const router = openApp("/import");

  await chooseFile(zip("ada-lovelace-history.zip"));

  await vi.waitFor(() => expect(upload.sent).toHaveLength(1));
  expect(upload.sent[0]?.headers.get("Authorization")).toBe("Bearer new");
  expect(await upload.sent[0]?.text()).not.toContain("ada-lovelace");
  expect(screen.getByText("ada-lovelace-history.zip")).toBeVisible();
  expect(router.state.location.href).toBe("/import");
});

test("the progress is shown all along, and said to a screen reader at each quarter only", async () => {
  const sendings = watchSendings();
  const upload = holdUpload();
  openApp("/import");
  await chooseFile(fileOfSize(18 * 1024 * 1024));
  await vi.waitFor(() => expect(upload.sent).toHaveLength(1));
  // The account, the budget and the token are read by `fetch`: the only sending of this kind is the file.
  const sending = sendings[0];
  // The sentence of the screen reader alone, in an element of its own: the same words are shown under the bar.
  const announced = screen.getByText(KEEP_OPEN, { selector: "output" });

  const heard: string[] = [];
  for (const percent of [10, 24, 25, 40, 49, 60, 99]) {
    progress(sending, percent);
    expect(screen.getByRole("progressbar"), `at ${percent}%`).toHaveAttribute("value", String(percent / 100));
    expect(screen.getByText(`18 MB · ${percent}% sent`), `at ${percent}%`).toBeVisible();
    heard.push(announced.textContent);
  }

  expect([...new Set(heard)]).toEqual([
    KEEP_OPEN,
    "25% of the file sent",
    "50% of the file sent",
    "75% of the file sent",
  ]);
  // Never rounded up: 100% would say that nothing is left.
  progress(sending, 99.6);
  expect(screen.getByText("18 MB · 99% sent")).toBeVisible();
  // A browser that does not know the size of what it sends says nothing of the share.
  progress(sending, 5, false);
  expect(screen.getByText("18 MB · 99% sent")).toBeVisible();

  upload.accept();

  await vi.waitFor(() => expect(announced).toHaveTextContent(CAN_CLOSE));
  expect(screen.getByText("18 MB · sent")).toBeVisible();
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
});

test("a user who stops the sending leaves, and the sending is given up", async () => {
  const sendings = watchSendings();
  const upload = holdUpload();
  const router = openApp("/import");
  await chooseFile(zip());
  await vi.waitFor(() => expect(upload.sent).toHaveLength(1));
  const givenUp = vi.fn<() => void>();
  sendings[0]?.addEventListener("abort", givenUp);
  fireEvent.click(screen.getByRole("link", { name: "Rate" }));

  fireEvent.click(await screen.findByRole("button", { name: "Stop sending" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Rate" })).toBeVisible();
  expect(router.state.location.pathname).toBe("/rate");
  expect(givenUp).toHaveBeenCalled();
});

test("a file chosen then left before the sending began is never sent", async () => {
  const renewal = deferred();
  server.use(
    mock.post("http://api.test/api/v1/users/token/refresh", async () => {
      await renewal.promise;
      return HttpResponse.json({ access_token: "new", refresh_token: "r2", token_type: "bearer", expires_in: 900 });
    }),
  );
  const upload = holdUpload();
  openApp("/import");
  await chooseFile(zip());
  fireEvent.click(screen.getByRole("link", { name: "Rate" }));
  fireEvent.click(await screen.findByRole("button", { name: "Stop sending" }));
  await screen.findByRole("heading", { level: 1, name: "Rate" });
  const sendings = watchSendings();

  renewal.resolve();

  await vi.waitFor(() => expect(localStorage.getItem("museflow.refreshToken")).toBe("r2"));
  // A turn of the event loop: a sending that was not given up would start now, once the renewed token is handed over.
  await new Promise((resolve) => setTimeout(resolve));
  expect(sendings).toHaveLength(0);
  expect(upload.sent).toHaveLength(0);
});

test("a sending that ends while the question is open closes it, and shows how it went", async () => {
  const upload = holdUpload();
  openApp("/import");
  await chooseFile(zip());
  await screen.findByRole("progressbar");
  fireEvent.click(screen.getByRole("link", { name: "Rate" }));
  await screen.findByRole("dialog");

  upload.accept();

  expect(await screen.findByRole("link", { name: "Continue" })).toBeVisible();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("another account that logs in does not find the file of the former one", async () => {
  server.use(mock.post(UPLOAD, () => HttpResponse.error()));
  openApp("/import");
  await chooseFile(zip("ada-lovelace-history.zip"));
  await screen.findByRole("alert");

  // As a login in another tab.
  await act(() => openSession({ access_token: "b", refresh_token: "s", expires_in: 900 }));

  expect(await screen.findByLabelText(/Choose the ZIP file/)).toBeInTheDocument();
  expect(screen.queryByText("ada-lovelace-history.zip")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
});

test("a session refused as the file is about to leave sends nothing", async () => {
  serve(defineFixture("userTokenRefresh", respond(401, problem(401, "user_session_ended"))));
  const upload = holdUpload();
  openApp("/import");
  const sendings = watchSendings();

  await chooseFile(zip());

  expect(await screen.findByRole("button", { name: "Log in" })).toBeVisible();
  expect(sendings).toHaveLength(0);
  expect(upload.sent).toHaveLength(0);
});

test("a logout during the sending leads to the login without a question", async () => {
  holdUpload();
  openApp("/import");
  await chooseFile(zip());
  await screen.findByRole("progressbar");

  // As a logout in another tab.
  act(() => closeSession());

  expect(await screen.findByRole("button", { name: "Log in" })).toBeVisible();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test.each([
  { language: "fr", title: "Importer votre historique", choose: /Choisir le fichier ZIP/, size: "18 Mo" },
  { language: "es", title: "Importar tu historial", choose: /Elegir el archivo ZIP/, size: "18 MB" },
])("the screen and the size of the file are in $language", async ({ language, title, choose, size }) => {
  await i18n.changeLanguage(language);
  openApp("/import");
  expect(await screen.findByRole("heading", { level: 1, name: title })).toBeVisible();

  await chooseFile(new File([new Uint8Array(18 * 1024 * 1024)], "photos.jpg"), choose);

  expect(await screen.findByText(size)).toBeVisible();
});

test("“I got the file” leads to the import, still under Discover, which says what is kept", async () => {
  openApp("/import/request");

  fireEvent.click(await screen.findByRole("link", { name: "I got the file" }));

  expect(await screen.findByRole("heading", { level: 1, name: "Import your history" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Discover", current: "page" })).toBeVisible();
  expect(screen.getByRole("link", { name: "What happens to your data" })).toHaveAttribute("href", "/privacy");
});
