import { act, fireEvent, screen, within } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import type { PlaylistDiscoveryCreateJobResponse } from "../../src/api/generated/museflow.schemas.ts";
import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";

const API = "http://api.test/api/v1";
const JOB_ID = "1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a20";
const MAKING = `/playlists/new/${JOB_ID}`;

beforeEach(async () => {
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
});

type Job = PlaylistDiscoveryCreateJobResponse;

function playlistJob(changes: Partial<Job> = {}): Job {
  return {
    id: JOB_ID,
    kind: "playlist_discovery_create",
    status: "running",
    error: null,
    progress: null,
    created_at: "2027-01-01T11:00:00Z",
    started_at: "2027-01-01T11:00:00Z",
    finished_at: null,
    input: {
      provider: "spotify",
      prompt: "Slow jazz",
      focus: "roots_revival",
      profile_name: "night-harbour",
      title: null,
      playlist_limit: 12,
    },
    result: null,
    ...changes,
  };
}

type JobError = NonNullable<Job["error"]>;

const failed = (code: JobError["code"], retryAt: string | null = null) =>
  playlistJob({ status: "failed", error: { code, retry_at: retryAt, message: "Never shown" } });

const done = (tracks = 10) =>
  playlistJob({
    status: "done",
    result: { playlist_id: "1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a21", title: "Slow summer night", tracks_count: tracks },
  });

/** The jobs of the user, each also read alone, as often as every 50 ms when it runs. */
function serveJobs(jobs: () => Job[]) {
  server.use(
    mock.get(`${API}/jobs`, () => HttpResponse.json({ items: jobs() })),
    mock.get(`${API}/jobs/:id`, () => HttpResponse.json(jobs()[0], { headers: { "Retry-After": "0.05" } })),
  );
}

/** The API takes the request: what it was sent, and the job is then there. */
function serveCreation() {
  const sent: unknown[] = [];
  server.use(
    mock.post(`${API}/playlists/discovery`, async ({ request }) => {
      sent.push(await request.json());
      serveJobs(() => [playlistJob({ status: "pending" })]);
      return HttpResponse.json(playlistJob({ status: "pending" }), { status: 202 });
    }),
  );
  return sent;
}

const submitButton = () => screen.findByRole("button", { name: /Create the playlist/ });

const press = (name: RegExp | string) => fireEvent.click(screen.getByRole("button", { name }));

const trackCount = () => within(screen.getByRole("group", { name: "Number of tracks" })).getByRole("status");

// Said on the screen, and again to a screen reader: the line that shows.
const shownStep = (words: string) => screen.findByText(words, { selector: "p" });

const wish = (text: string) => fireEvent.change(screen.getByLabelText(/Anything in mind/), { target: { value: text } });

test("without a wish, ten tracks that widen the taste are asked for", async () => {
  const sent = serveCreation();
  openApp("/playlists/new");
  await submitButton();
  expect(screen.getByRole("button", { name: /^Widen/ })).toHaveAttribute("aria-pressed", "true");

  press(/Create the playlist/);

  expect(await shownStep("Waiting to start")).toBeVisible();
  // The direction shown is the API's own choice: not sent.
  expect(sent).toEqual([{ prompt: null, focus: null, playlist_limit: 10 }]);
});

test("a wish alone asks for no direction, and says so", async () => {
  const sent = serveCreation();
  openApp("/playlists/new");
  await submitButton();

  wish("  Slow jazz ");
  expect(screen.getByText("Without a direction, the playlist only follows your wish.")).toBeVisible();
  press(/Create the playlist/);

  await shownStep("Waiting to start");
  expect(sent).toEqual([{ prompt: "Slow jazz", focus: null, playlist_limit: 10 }]);
});

test("a direction picked is sent", async () => {
  const sent = serveCreation();
  openApp("/playlists/new");
  await submitButton();
  wish("Slow jazz");

  press(/^Back to my roots/);
  press(/Create the playlist/);

  await shownStep("Waiting to start");
  expect(sent).toEqual([{ prompt: "Slow jazz", focus: "roots_revival", playlist_limit: 10 }]);
});

test("a second press on a direction takes it back", async () => {
  const sent = serveCreation();
  openApp("/playlists/new");
  await submitButton();
  wish("Slow jazz");

  press(/^Build a bridge/);
  press(/^Build a bridge/);

  expect(screen.getByRole("button", { name: /^Build a bridge/ })).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByText("Without a direction, the playlist only follows your wish.")).toBeVisible();
  press(/Create the playlist/);
  await shownStep("Waiting to start");
  expect(sent).toEqual([{ prompt: "Slow jazz", focus: null, playlist_limit: 10 }]);
});

test("a wish is 500 characters at most", async () => {
  openApp("/playlists/new");
  await submitButton();

  expect(screen.getByLabelText(/Anything in mind/)).toHaveAttribute("maxlength", "500");
});

test("another account that logs in does not find the wish of the former one", async () => {
  openApp("/playlists/new");
  await submitButton();
  wish("Slow jazz");

  // As a login in another tab.
  await act(() => openSession({ access_token: "b", refresh_token: "s", expires_in: 900 }));

  await vi.waitFor(() => expect(screen.getByLabelText(/Anything in mind/)).toHaveValue(""));
});

test.each([
  { button: "More tracks", presses: 25, count: "30" },
  { button: "Fewer tracks", presses: 12, count: "1" },
])("the number of tracks stops at $count", async ({ button, presses, count }) => {
  openApp("/playlists/new");
  await submitButton();

  for (let pressed = 0; pressed < presses; pressed++) press(button);

  expect(trackCount()).toHaveTextContent(count);
  expect(screen.getByRole("button", { name: button })).toHaveAttribute("aria-disabled", "true");
});

test.each([
  {
    refusal: "no profile",
    status: 404,
    code: "taste_profile_not_found" as const,
    says: "You have no profile ready. Build one first.",
  },
  {
    refusal: "a profile still building",
    status: 409,
    code: "taste_profile_not_ready" as const,
    says: "Your profile is not ready yet. Finish building it first.",
  },
  {
    refusal: "a playlist already being made",
    status: 409,
    code: "job_already_active" as const,
    says: "A playlist is already being made: Discover shows it. Wait for it to end.",
  },
  {
    refusal: "Spotify disconnected",
    status: 409,
    code: "provider_not_connected" as const,
    says: "Your Spotify is no longer connected. Connect it again.",
  },
])("$refusal is said above the button, and what was typed is kept", async ({ status, code, says }) => {
  serve(defineFixture("playlistDiscoveryCreate", respond(status, problem(status, code))));
  openApp("/playlists/new");
  await submitButton();

  wish("Slow jazz");
  press(/^Build a bridge/);
  press("More tracks");
  press(/Create the playlist/);

  expect(await screen.findByRole("alert")).toHaveTextContent(says);
  expect(screen.getByRole("button", { name: /^Build a bridge/ })).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByLabelText(/Anything in mind/)).toHaveValue("Slow jazz");
  expect(trackCount()).toHaveTextContent("11");
  expect(await submitButton()).toBeEnabled();
});

test.each([
  { status: 404, code: "taste_profile_not_found" as const },
  { status: 409, code: "taste_profile_not_ready" as const },
])("a refusal with $code leads to the build of the profile", async ({ status, code }) => {
  serve(defineFixture("playlistDiscoveryCreate", respond(status, problem(status, code))));
  openApp("/playlists/new");
  await submitButton();

  press(/Create the playlist/);

  expect(await screen.findByRole("link", { name: "Build my profile" })).toHaveAttribute("href", "/profile/build");
});

test("a Spotify found disconnected keeps the form, and leads to the connection", async () => {
  openApp("/playlists/new");
  await submitButton();
  wish("Slow jazz");
  // Read again, the account would say so too, and the form would be replaced.
  serve(defineFixture("userMeGet", { email: "ada@example.com", providers: [] }));
  serve(defineFixture("playlistDiscoveryCreate", respond(409, problem(409, "provider_not_connected"))));

  press(/Create the playlist/);

  expect(await screen.findByRole("link", { name: "Connect Spotify" })).toHaveAttribute("href", "/connect");
  expect(screen.getByLabelText(/Anything in mind/)).toHaveValue("Slow jazz");
});

test("a playlist refused because one is being made is then shown by Discover", async () => {
  serveReadyUser();
  openApp("/playlists/new");
  await submitButton();
  server.use(
    mock.post(`${API}/playlists/discovery`, () => {
      // Asked for meanwhile, as by another device.
      serveJobs(() => [playlistJob()]);
      return HttpResponse.json(problem(409, "job_already_active"), { status: 409 });
    }),
  );
  press(/Create the playlist/);
  await screen.findByRole("alert");

  // The entry of the frame, and the link back: both lead there.
  fireEvent.click(screen.getByRole("link", { name: "Discover", current: "page" }));

  expect(await screen.findByRole("link", { name: "Follow it" })).toHaveAttribute("href", MAKING);
});

test("a budget found used up at the start blocks the button, and says until when, once", async () => {
  openApp("/playlists/new");
  await submitButton();
  wish("Slow jazz");
  server.use(
    mock.post(`${API}/playlists/discovery`, () => {
      // Spent meanwhile, as by another device.
      serve(
        defineFixture("llmBudgetList", {
          items: [{ period: "week", used_share: 1, resets_at: "2027-01-04T12:00:00Z" }],
        }),
      );
      return HttpResponse.json(problem(429, "llm_budget_exceeded"), { status: 429 });
    }),
  );

  press(/Create the playlist/);

  expect(await screen.findByText("Your AI budget is used up. It starts again on Monday, January 4.")).toBeVisible();
  await vi.waitFor(async () => expect(await submitButton()).toBeDisabled());
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(screen.getByLabelText(/Anything in mind/)).toHaveValue("Slow jazz");
});

test("a playlist being made shows its step, which may go back", async () => {
  let step: "discovery_search" | "discovery_artists" = "discovery_search";
  serveJobs(() => [playlistJob({ progress: { step, attempt: 2, done: null, total: null } })]);
  openApp(MAKING);
  expect(await shownStep("Looking for their tracks")).toBeVisible();

  step = "discovery_artists";

  expect(await shownStep("The AI is choosing artists for you")).toBeVisible();
  expect(screen.queryByText("Looking for their tracks")).not.toBeInTheDocument();
});

test.each([
  { step: "discovery_picks" as const, says: "The AI keeps the best ones" },
  { step: "playlist_create" as const, says: "Creating the playlist at your music provider" },
  { step: "enrich_tracks" as const, says: "Putting your playlist together" },
])("the step $step is said in words", async ({ step, says }) => {
  serveJobs(() => [playlistJob({ progress: { step, attempt: null, done: null, total: null } })]);

  openApp(MAKING);

  expect(await shownStep(says)).toBeVisible();
});

test("a playlist ready while the user waits is said, with the way to it", async () => {
  let job = playlistJob();
  serveJobs(() => [job]);
  openApp(MAKING);
  await screen.findByRole("progressbar");

  job = done(1);

  expect(await screen.findByRole("heading", { level: 1, name: "Slow summer night" })).toBeVisible();
  expect(screen.getByText("1 track by an artist you don't know. It is also in your music library.")).toBeVisible();
  expect(screen.getByRole("link", { name: "Open the playlist" })).toHaveAttribute(
    "href",
    "/playlists/1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a21",
  );
});

test.each([
  { code: "discovery_no_new_tracks" as const, says: "Nothing new was found. Try another wish or another direction." },
  { code: "discovery_strategy_failed" as const, says: "The AI could not choose artists for you. Start again." },
  { code: "playlist_no_tracks" as const, says: "No track was found for this playlist." },
  { code: "llm_budget_exceeded" as const, says: "Your AI budget is used up." },
])("a playlist that failed with $code says why, and starts again with the same wishes", async ({ code, says }) => {
  serveJobs(() => [failed(code)]);
  openApp(MAKING);
  expect(await screen.findByRole("heading", { level: 1, name: "Your playlist was not created" })).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent(says);

  fireEvent.click(screen.getByRole("link", { name: "Start again" }));

  expect(await screen.findByLabelText(/Anything in mind/)).toHaveValue("Slow jazz");
  expect(screen.getByRole("button", { name: /^Back to my roots/ })).toHaveAttribute("aria-pressed", "true");
  expect(trackCount()).toHaveTextContent("12");
});

test("a playlist that may only be asked for again later says from when", async () => {
  serveJobs(() => [failed("rate_limited", "2099-01-04T12:00:00Z")]);

  openApp(MAKING);

  expect(await screen.findByText(/^You can start again on Sunday, January 4/)).toBeVisible();
  expect(screen.queryByRole("link", { name: "Start again" })).not.toBeInTheDocument();
});

test("a retry date that has passed leaves the way to start again", async () => {
  serveJobs(() => [failed("rate_limited", "2020-01-04T12:00:00Z")]);

  openApp(MAKING);

  expect(await screen.findByRole("link", { name: "Start again" })).toBeVisible();
  expect(screen.queryByText(/^You can start again on/)).not.toBeInTheDocument();
});

test.each([{ code: "taste_profile_not_found" as const }, { code: "taste_profile_not_ready" as const }])(
  "a playlist that failed with $code leads to the build of the profile",
  async ({ code }) => {
    serveJobs(() => [failed(code)]);

    openApp(MAKING);

    expect(await screen.findByRole("link", { name: "Build my profile" })).toHaveAttribute("href", "/profile/build");
  },
);

test("a playlist that failed for want of Spotify leads to the connection", async () => {
  serveJobs(() => [failed("provider_not_connected")]);

  openApp(MAKING);

  expect(await screen.findByRole("link", { name: "Connect Spotify" })).toHaveAttribute("href", "/connect");
  expect(screen.queryByRole("link", { name: "Start again" })).not.toBeInTheDocument();
});

test("a playlist that failed without a reason says that something went wrong", async () => {
  serveJobs(() => [playlistJob({ status: "failed" })]);

  openApp(MAKING);

  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong on our side.");
});

test("a wish or a direction left out the first time is still left out when starting again", async () => {
  const job = failed("stalled");
  serveJobs(() => [{ ...job, input: { ...job.input, prompt: null, focus: null } }]);

  openApp(`/playlists/new?from=${JOB_ID}`);

  expect(await screen.findByLabelText(/Anything in mind/)).toHaveValue("");
  expect(screen.getByRole("button", { name: /^Widen/ })).toHaveAttribute("aria-pressed", "true");
});

test("a job too old for the list of the jobs is read alone", async () => {
  server.use(mock.get(`${API}/jobs/:id`, () => HttpResponse.json(done())));

  openApp(MAKING);

  expect(await screen.findByRole("heading", { level: 1, name: "Slow summer night" })).toBeVisible();
});

test("a running job that the list does not hold is read until it ends", async () => {
  let job = playlistJob();
  server.use(mock.get(`${API}/jobs/:id`, () => HttpResponse.json(job, { headers: { "Retry-After": "0.05" } })));
  openApp(MAKING);
  await screen.findByRole("progressbar");
  // The focus that was on the link goes with it, to the title.
  screen.getByRole("link", { name: "Back to Discover" }).focus();

  job = done();

  const title = await screen.findByRole("heading", { level: 1, name: "Slow summer night" });
  await vi.waitFor(() => expect(title).toHaveFocus());
});

test("a title written by the AI is shown as text only", async () => {
  const title = "<img src=x onerror=alert(1)>";
  const job = done();
  serveJobs(() => [{ ...job, result: job.result && { ...job.result, title } }]);

  openApp(MAKING);

  expect(await screen.findByRole("heading", { level: 1, name: title })).toBeVisible();
  expect(screen.queryByRole("img")).not.toBeInTheDocument();
});

test.each([
  { address: "an address that is no identifier", path: "/playlists/new/..%2F..%2Fusers%2Fme" },
  { address: "the job of another user", path: MAKING },
])("$address says that the page does not exist", async ({ path }) => {
  server.use(mock.get(`${API}/jobs/:id`, () => HttpResponse.json(problem(404, "job_not_found"), { status: 404 })));

  openApp(path);

  expect(await screen.findByRole("heading", { level: 1, name: "This page does not exist" })).toBeVisible();
});

test("a job that is not a playlist says that the page does not exist", async () => {
  server.use(mock.get(`${API}/jobs/:id`, () => HttpResponse.json({ ...done(), kind: "track_history_import" })));

  openApp(MAKING);

  expect(await screen.findByRole("heading", { level: 1, name: "This page does not exist" })).toBeVisible();
});

test("a job that cannot be read says so, and is read again on demand", async () => {
  server.use(mock.get(`${API}/jobs/:id`, () => HttpResponse.error()));
  openApp(MAKING);
  expect(await screen.findByRole("alert")).toHaveTextContent("We cannot reach MuseFlow.");
  server.use(mock.get(`${API}/jobs/:id`, () => HttpResponse.json(done())));

  press("Try again");

  expect(await screen.findByRole("heading", { level: 1, name: "Slow summer night" })).toBeVisible();
});

test("starting again from a job the user does not have leaves an empty form", async () => {
  server.use(mock.get(`${API}/jobs/:id`, () => HttpResponse.json(problem(404, "job_not_found"), { status: 404 })));

  openApp(`/playlists/new?from=${JOB_ID}`);

  expect(await screen.findByLabelText(/Anything in mind/)).toHaveValue("");
});

test("starting again from what is no identifier reads no job", async () => {
  const read: string[] = [];
  server.use(
    mock.get(`${API}/jobs/:id`, ({ request }) => {
      read.push(request.url);
      return HttpResponse.json(done());
    }),
  );

  openApp("/playlists/new?from=nonsense");

  expect(await screen.findByLabelText(/Anything in mind/)).toHaveValue("");
  expect(read).toEqual([]);
});

/** A user whose history is imported and whose profile is ready, on Discover. */
function serveReadyUser() {
  server.use(
    mock.get(`${API}/tracks`, () => HttpResponse.json({ items: [{ name: "A fictional track" }] })),
    mock.get(`${API}/taste-profiles`, () =>
      HttpResponse.json({
        items: [{ name: "night-harbour", title: "Night Harbour", status: "finished", is_default: true }],
      }),
    ),
    mock.get(`${API}/taste-profiles/:name`, () =>
      HttpResponse.json({ profile: { personality_archetype: "The Keeper", musical_identity_summary: null } }),
    ),
  );
}

const createLink = /Create my first playlist|New playlist/;

test("Discover shows the playlist being made, and leads to its screen", async () => {
  serveReadyUser();
  serveJobs(() => [playlistJob({ progress: { step: "discovery_search", attempt: 1, done: null, total: null } })]);

  openApp("/");

  expect(await screen.findByRole("link", { name: "Follow it" })).toHaveAttribute("href", MAKING);
  expect(await shownStep("Looking for their tracks")).toBeVisible();
  expect(screen.queryByRole("link", { name: createLink })).not.toBeInTheDocument();
});

test("Discover says when the playlist is ready, and leads to it", async () => {
  serveReadyUser();
  let job = playlistJob();
  serveJobs(() => [job]);
  openApp("/");
  await screen.findByRole("link", { name: "Follow it" });

  screen.getByRole("link", { name: "Follow it" }).focus();

  job = done();

  expect(await screen.findByRole("link", { name: "Open “Slow summer night”" })).toHaveAttribute(
    "href",
    "/playlists/1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a21",
  );
  expect(screen.getByRole("link", { name: /^New playlist/ })).toHaveAttribute("href", "/playlists/new");
  expect(screen.getByText("Your playlist is ready")).toBeInTheDocument();
  await vi.waitFor(() => expect(screen.getByRole("heading", { level: 2 })).toHaveFocus());
});

test("Discover says why the playlist was not made, and how to start again", async () => {
  serveReadyUser();
  serveJobs(() => [failed("discovery_no_new_tracks")]);

  openApp("/");

  expect(await screen.findByRole("alert")).toHaveTextContent("Your playlist was not created");
  expect(screen.getByRole("link", { name: "Start again" })).toHaveAttribute("href", `/playlists/new?from=${JOB_ID}`);
  expect(screen.queryByRole("link", { name: createLink })).not.toBeInTheDocument();
  // Ended before Discover was opened: read on the screen, not announced.
  expect(screen.queryByText("Your playlist was not created", { selector: "output" })).not.toBeInTheDocument();
});

test("Discover still shows the playlist being made while the history is imported again", async () => {
  serveReadyUser();
  const imported = {
    id: "1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a22",
    kind: "track_history_import",
    status: "running",
    error: null,
    progress: null,
    result: null,
  };
  server.use(
    mock.get(`${API}/jobs`, () => HttpResponse.json({ items: [imported, playlistJob()] })),
    mock.get(`${API}/jobs/:id`, ({ params }) => HttpResponse.json(params["id"] === JOB_ID ? playlistJob() : imported)),
  );

  openApp("/");

  expect(await screen.findByRole("link", { name: "Follow it" })).toHaveAttribute("href", MAKING);
});

test("a playlist that fails while Discover is open is announced", async () => {
  serveReadyUser();
  let job = playlistJob();
  serveJobs(() => [job]);
  openApp("/");
  await screen.findByRole("link", { name: "Follow it" });

  job = failed("stalled");

  expect(await screen.findByRole("alert")).toHaveTextContent("It stopped before the end.");
  expect(screen.getByText("Your playlist was not created", { selector: "output" })).toBeInTheDocument();
});

test.each([{ address: "/playlists/new" }, { address: MAKING }])(
  "on $address, Discover stays the current entry",
  async ({ address }) => {
    serveJobs(() => [playlistJob()]);

    openApp(address);

    expect(await screen.findByRole("link", { name: "Discover", current: "page" })).toBeInTheDocument();
  },
);
