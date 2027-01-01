import { fireEvent, screen } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import type {
  TasteBuildJobResponse,
  TasteProfileSummaryResponse,
  TrackHistoryImportJobResponse,
} from "../../src/api/generated/museflow.schemas.ts";
import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";
import { deferred } from "./deferred.ts";

const API = "http://api.test/api/v1";

beforeEach(async () => {
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
  // The history is imported, unless a test says not.
  server.use(mock.get(`${API}/tracks`, () => HttpResponse.json({ items: [{ name: "A fictional track" }] })));
});

function buildJob(changes: Partial<TasteBuildJobResponse> = {}): TasteBuildJobResponse {
  return {
    id: "1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a12",
    kind: "taste_build",
    status: "running",
    error: null,
    progress: null,
    created_at: "2027-01-01T11:00:00Z",
    started_at: "2027-01-01T11:00:00Z",
    finished_at: null,
    input: { name: "night-harbour", title: "Night Harbour", rated_only: false },
    result: null,
    ...changes,
  };
}

type JobError = NonNullable<TasteBuildJobResponse["error"]>;

function stopped(code: JobError["code"], retryAt: string | null = null) {
  return buildJob({ status: "failed", error: { code, retry_at: retryAt, message: "Never shown" } });
}

function profile(changes: Partial<TasteProfileSummaryResponse> = {}): TasteProfileSummaryResponse {
  return {
    id: "1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a13",
    name: "night-harbour",
    title: "Night Harbour",
    status: "finished",
    is_default: true,
    tracks_count: 120,
    logic_version: "1",
    created_at: "2027-01-01T11:00:00Z",
    updated_at: "2027-01-01T11:00:00Z",
    ...changes,
  };
}

function serveJobs(...jobs: (TasteBuildJobResponse | TrackHistoryImportJobResponse)[]) {
  server.use(
    mock.get(`${API}/jobs`, () => HttpResponse.json({ items: jobs })),
    mock.get(`${API}/jobs/:id`, () => HttpResponse.json(jobs[0], { headers: { "Retry-After": "5" } })),
  );
}

function serveProfiles(...profiles: TasteProfileSummaryResponse[]) {
  server.use(mock.get(`${API}/taste-profiles`, () => HttpResponse.json({ items: profiles })));
}

/** What the AI drew, or no answer at all. */
function servePortrait(archetype: string | null, summary: string | null) {
  server.use(
    mock.get(`${API}/taste-profiles/:name`, () =>
      HttpResponse.json({ profile: { personality_archetype: archetype, musical_identity_summary: summary } }),
    ),
  );
}

/** The API takes the build: the titles it was sent, and the job is then there. */
function serveBuild() {
  const sent: unknown[] = [];
  server.use(
    mock.post(`${API}/taste-profiles`, async ({ request }) => {
      sent.push(await request.json());
      serveJobs(buildJob({ status: "pending" }));
      return HttpResponse.json(buildJob({ status: "pending" }), { status: 202 });
    }),
  );
  return sent;
}

const usedUp = () =>
  serve(
    defineFixture("llmBudgetList", {
      items: [{ period: "week", used_share: 1, resets_at: "2027-01-04T12:00:00Z" }],
    }),
  );

const BLOCKED = "Your AI budget is used up. It starts again on Monday, January 4.";

function start(title?: string) {
  if (title !== undefined) fireEvent.change(screen.getByLabelText("Name of the profile"), { target: { value: title } });
  fireEvent.click(screen.getByRole("button", { name: /Start the build/ }));
}

const startButton = () => screen.findByRole("button", { name: /Start the build/ });

test("the build screen fills in a title, says what the build costs, and sends the title to the API", async () => {
  serve(
    defineFixture("llmBudgetList", {
      items: [{ period: "week", used_share: 0.13, resets_at: "2027-01-04T12:00:00Z" }],
    }),
  );
  const sent = serveBuild();
  const router = openApp("/profile/build");
  expect(await startButton()).toHaveAccessibleName(/^Start the build ?uses a larger share of your AI budget$/);
  expect(screen.getByLabelText("Name of the profile")).toHaveValue("My profile");
  expect(await screen.findByText("13% used this week")).toBeVisible();
  expect(screen.getByText(/The budget starts again on Monday\./)).toBeVisible();

  start();

  expect(await screen.findByRole("heading", { name: "Your profile is being built" })).toBeVisible();
  expect(router.state.location.pathname).toBe("/");
  expect(sent).toEqual([{ title: "My profile" }]);
});

test.each([
  {
    refusal: "no history yet",
    status: 409,
    code: "taste_no_seed" as const,
    says: "There is no listening to build from. Import your history first.",
  },
  {
    refusal: "a build already running",
    status: 409,
    code: "job_already_active" as const,
    says: "Wait for the build under way to end, then try again.",
  },
  {
    refusal: "a title already taken",
    status: 409,
    code: "taste_profile_already_exists" as const,
    says: "You already have a profile of this name. Give it another one.",
  },
])("$refusal is said above the button, and the title typed is kept", async ({ status, code, says }) => {
  serve(defineFixture("tasteProfileBuild", respond(status, problem(status, code))));
  openApp("/profile/build");
  await startButton();

  start("Night Harbour");

  expect(await screen.findByRole("alert")).toHaveTextContent(says);
  expect(screen.getByLabelText("Name of the profile")).toHaveValue("Night Harbour");
  expect(await startButton()).toBeEnabled();
});

test("a title without a letter nor a digit is refused before it is sent", async () => {
  openApp("/profile/build");
  await startButton();

  // A call to the API would fail the test: nothing answers it.
  start("🎵 !");

  expect(await screen.findByRole("alert")).toHaveTextContent("Give a name with a letter or a digit.");
});

test("with the budget used up, the build cannot be started, and says until when", async () => {
  usedUp();

  openApp("/profile/build");

  expect(await screen.findByText(BLOCKED)).toBeVisible();
  expect(await startButton()).toBeDisabled();
});

test("a budget found used up at the start blocks the button, without counting the minutes to wait", async () => {
  openApp("/profile/build");
  await startButton();
  server.use(
    mock.post(`${API}/taste-profiles`, () => {
      // Spent meanwhile, as by another device.
      usedUp();
      return HttpResponse.json(problem(429, "llm_budget_exceeded"), {
        status: 429,
        headers: { "Retry-After": "Mon, 04 Jan 2027 12:00:00 GMT" },
      });
    }),
  );

  start();

  expect(await screen.findByText(BLOCKED)).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test.each([
  { address: "/", where: "Discover" },
  { address: "/profile", where: "the profile" },
])("a paused build is said on $where, and goes on with the same title", async ({ address }) => {
  serveJobs(stopped("taste_build_paused"));
  const sent = serveBuild();
  openApp(address);
  expect(await screen.findByRole("heading", { name: "The build of your profile is paused" })).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent("The AI stopped on the way. What it has read is kept.");

  fireEvent.click(screen.getByRole("button", { name: /Continue the build/ }));

  expect(await screen.findByRole("heading", { name: "Your profile is being built" })).toBeVisible();
  expect(sent).toEqual([{ title: "Night Harbour" }]);
});

test("a build refused again says why above its button", async () => {
  serveJobs(stopped("taste_build_paused"));
  serve(defineFixture("tasteProfileBuild", respond(409, problem(409, "taste_build_in_progress"))));
  openApp("/profile");

  fireEvent.click(await screen.findByRole("button", { name: /Continue the build/ }));

  expect(await screen.findByText("Wait for the build under way to end, then try again.")).toBeVisible();
});

test("a build paused by the budget goes on once the budget starts again", async () => {
  usedUp();
  serveJobs(stopped("llm_budget_exceeded", "2027-01-04T12:00:00Z"));

  openApp("/profile");

  expect(await screen.findByText(BLOCKED)).toBeVisible();
  expect(screen.getByRole("button", { name: /Continue the build/ })).toBeDisabled();
});

test("a build paused until a date says when it can go on, without a button before then", async () => {
  vi.stubEnv("TZ", "Europe/Paris");
  serveJobs(stopped("rate_limited", "2099-01-04T11:00:00Z"));

  openApp("/profile");

  expect(await screen.findByText("The build can go on from Sunday, January 4 at 12:00 PM.")).toBeVisible();
  expect(screen.queryByRole("button", { name: /Continue/ })).not.toBeInTheDocument();
  vi.unstubAllEnvs();
});

test("a build that failed for good can start again", async () => {
  serveJobs(stopped("taste_build_failed"));

  openApp("/profile");

  expect(await screen.findByRole("heading", { name: "Your profile was not built" })).toBeVisible();
  expect(screen.getByRole("button", { name: /Start again/ })).toBeEnabled();
});

test("a build that found no listening leads to the import", async () => {
  serveJobs(stopped("taste_no_seed"));

  openApp("/profile");

  expect(await screen.findByRole("link", { name: "Import my history" })).toHaveAttribute("href", "/import");
  expect(screen.queryByRole("button", { name: /Start again/ })).not.toBeInTheDocument();
});

test("a profile left unfinished, whose job the API has forgotten, can go on", async () => {
  serveProfiles(profile({ status: "building" }));

  openApp("/profile");

  expect(await screen.findByRole("button", { name: /Continue the build/ })).toBeEnabled();
});

test.each([
  { step: "not started", status: "pending" as const, progress: null, says: "Waiting to start" },
  {
    step: "reading the fourth era",
    status: "running" as const,
    progress: { step: "taste_periods" as const, attempt: null, done: 3, total: 8 },
    says: "Era 4 of 8",
  },
  {
    step: "writing the portrait",
    status: "running" as const,
    progress: { step: "taste_reflect" as const, attempt: null, done: null, total: null },
    says: "Writing your portrait",
  },
  { step: "not named", status: "running" as const, progress: null, says: "Building your profile" },
])("a build $step is said in words on the profile", async ({ status, progress, says }) => {
  serveJobs(buildJob({ status, progress }));

  openApp("/profile");

  expect(await screen.findByText(says)).toBeVisible();
  expect(screen.getByRole("progressbar", { name: "Your profile" })).toBeInTheDocument();
});

test("a build under way is the second step on Discover", async () => {
  serveJobs(buildJob({ progress: { step: "taste_periods", attempt: null, done: 0, total: 8 } }));

  openApp("/");

  const words = await screen.findByText("Era 1 of 8", { selector: "p" });
  const step = words.closest("li");
  expect(step).toHaveAttribute("aria-current", "step");
  expect(step).toHaveTextContent("Your profile");
});

test("a ready profile is announced on Discover with what the AI drew, shown as text only", async () => {
  serveProfiles(profile());
  servePortrait("<img src=x onerror=alert(1)>", "<b>Slow nights</b>");

  openApp("/");

  expect(await screen.findByRole("heading", { level: 2, name: "<img src=x onerror=alert(1)>" })).toBeVisible();
  expect(screen.getByText("<b>Slow nights</b>")).toBeVisible();
  expect(screen.getByRole("link", { name: /Create my first playlist/ })).toHaveAttribute("href", "/playlists/new");
  expect(screen.getByRole("link", { name: "Read my profile" })).toHaveAttribute("href", "/profile");
});

test("a ready profile whose portrait is empty is still announced", async () => {
  serveProfiles(profile());
  servePortrait(null, null);

  openApp("/");

  expect(await screen.findByRole("heading", { level: 2, name: "Your profile is ready" })).toBeVisible();
});

test("the title typed by the user is shown as text only", async () => {
  serveProfiles(profile({ title: "<img src=x onerror=alert(1)>" }));

  openApp("/profile");

  expect(await screen.findByText("<img src=x onerror=alert(1)>")).toBeVisible();
});

test("a profile built from the history already there leaves a failed import behind", async () => {
  const failedImport: TrackHistoryImportJobResponse = {
    id: "1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a11",
    kind: "track_history_import",
    status: "failed",
    error: { code: "unexpected", retry_at: null, message: "Never shown" },
    progress: null,
    created_at: "2027-01-01T10:00:00Z",
    started_at: "2027-01-01T10:00:00Z",
    finished_at: "2027-01-01T10:01:00Z",
    input: { provider: "spotify", min_ms_played: 30_000, purge: false },
    result: null,
  };
  // The newest first.
  serveJobs(buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }), failedImport);
  serveProfiles(profile());
  servePortrait(null, null);

  openApp("/");

  expect(await screen.findByRole("heading", { level: 2, name: "Your profile is ready" })).toBeVisible();
});

test.each([
  { address: "/", where: "Discover" },
  { address: "/profile", where: "the profile" },
])("profiles that cannot be read are said on $where, and can be asked again", async ({ address }) => {
  serve(defineFixture("tasteProfileList", respond(403, problem(403, "account_inactive"))));
  openApp(address);
  expect(await screen.findByRole("alert")).toHaveTextContent("This account is disabled. Please contact the team.");
  server.resetHandlers();

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  await vi.waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
});

test("with a history and no profile, the profile leads to the build", async () => {
  openApp("/profile");

  expect(await screen.findByRole("link", { name: "Build my profile" })).toHaveAttribute("href", "/profile/build");
});

test("the end of a build is announced to who watched it, before the profile is read again", async () => {
  serveJobs(buildJob({ progress: { step: "taste_periods", attempt: null, done: null, total: 8 } }));
  servePortrait(null, null);
  openApp("/");
  expect(await screen.findByText("Era 1 of 8", { selector: "p" })).toBeVisible();

  serveJobs(buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }));
  const answer = deferred();
  server.use(
    mock.get(`${API}/taste-profiles`, async () => {
      await answer.promise;
      return HttpResponse.json({ items: [profile()] });
    }),
  );
  // As when the window gets the focus back.
  fireEvent(window, new Event("visibilitychange"));

  expect(await screen.findByRole("heading", { level: 2, name: "Your profile is ready" })).toBeVisible();
  expect(screen.getByText("Your profile is ready", { selector: "output" })).toBeInTheDocument();
  answer.resolve();
});

test("a build that failed without giving a reason says that something went wrong", async () => {
  serveJobs(buildJob({ status: "failed" }));

  openApp("/profile");

  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong on our side.");
});

test("a build that failed for good is said on Discover, with how to start again", async () => {
  serveJobs(stopped("taste_build_failed"));

  openApp("/");

  expect(await screen.findByRole("heading", { level: 2, name: "Your profile was not built" })).toBeVisible();
  expect(screen.getByRole("button", { name: /Start again/ })).toBeEnabled();
});

test("a profile finished by other means after its build failed is ready", async () => {
  serveJobs(stopped("taste_build_paused"));
  serveProfiles(profile());

  openApp("/profile");

  expect(await screen.findByRole("heading", { level: 2, name: "Your profile is ready" })).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
