import { fireEvent, screen, within } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import type {
  TasteBuildJobResponse,
  TasteProfileDataResponse,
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

afterEach(() => {
  vi.unstubAllEnvs();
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

/** A profile in full, whose portrait the AI left empty but for what is given. */
function serveReading(
  drawn: Partial<TasteProfileDataResponse> = {},
  summary: Partial<TasteProfileSummaryResponse> = {},
) {
  const asked: unknown[] = [];
  server.use(
    mock.get(`${API}/taste-profiles/:name`, ({ params }) => {
      asked.push(params.name);
      return HttpResponse.json({
        ...profile(summary),
        profile: {
          taste_timeline: [],
          core_identity: {},
          current_vibe: {},
          personality_archetype: null,
          life_phase_insights: [],
          musical_identity_summary: null,
          behavioral_traits: {},
          discovery_style: null,
          ...drawn,
        },
      });
    }),
  );
  return asked;
}

/** What the AI drew: a null is a part it left empty. */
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

const weekBudget = (usedShare: number, resetsAt: string) =>
  serve(defineFixture("llmBudgetList", { items: [{ period: "week", used_share: usedShare, resets_at: resetsAt }] }));

const BLOCKED = "Your AI budget is used up. It starts again on Monday, January 4.";

const type = (title: string) =>
  fireEvent.change(screen.getByLabelText("Name of the profile"), { target: { value: title } });

function start() {
  fireEvent.click(screen.getByRole("button", { name: /Start the build/ }));
}

const startButton = () => screen.findByRole("button", { name: /Start the build/ });

test("the build screen says what the build costs", async () => {
  weekBudget(0.13, "2027-01-04T12:00:00Z");

  openApp("/profile/build");

  expect(await startButton()).toHaveAccessibleName(/^Start the build ?uses a larger share of your AI budget$/);
  expect(await screen.findByText("13% used this week")).toBeVisible();
  expect(screen.getByText(/The budget starts again on Monday\./)).toBeVisible();
});

test("a title left as the screen filled it in is sent to the API", async () => {
  const sent = serveBuild();
  openApp("/profile/build");
  await startButton();
  expect(screen.getByLabelText("Name of the profile")).toHaveValue("My profile");

  start();

  expect(await screen.findByRole("heading", { name: "Your profile is being built" })).toBeVisible();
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

  type("Night Harbour");
  start();

  expect(await screen.findByRole("alert")).toHaveTextContent(says);
  expect(screen.getByLabelText("Name of the profile")).toHaveValue("Night Harbour");
  expect(await startButton()).toBeEnabled();
});

test("a title without a letter nor a digit is refused before it is sent", async () => {
  const sent = serveBuild();
  openApp("/profile/build");
  await startButton();

  type("🎵 !");
  start();

  expect(await screen.findByRole("alert")).toHaveTextContent("Give a name with a letter or a digit.");
  expect(await startButton()).toBeEnabled();
  expect(sent).toEqual([]);
});

test("with the budget used up, the build cannot be started, and says until when", async () => {
  weekBudget(1, "2027-01-04T12:00:00Z");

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
      weekBudget(1, "2027-01-04T12:00:00Z");
      return HttpResponse.json(problem(429, "llm_budget_exceeded"), {
        status: 429,
        headers: { "Retry-After": "Mon, 04 Jan 2027 12:00:00 GMT" },
      });
    }),
  );

  start();

  expect(await screen.findByText(BLOCKED)).toBeVisible();
  // The end of the sending: only then could an error have shown.
  await vi.waitFor(async () => expect(await startButton()).toHaveTextContent("Start the build"));
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("a budget refusal that the budget does not confirm is said, without counting the minutes to wait", async () => {
  serve(
    defineFixture(
      "tasteProfileBuild",
      respond(429, problem(429, "llm_budget_exceeded"), { "Retry-After": "Mon, 04 Jan 2027 12:00:00 GMT" }),
    ),
  );
  openApp("/profile/build");
  await startButton();

  start();

  expect(await screen.findByRole("alert")).toHaveTextContent("Your AI budget is used up.");
  expect(screen.getByRole("alert")).not.toHaveTextContent("Try again in");
});

test("a build refused for want of history leads to the import", async () => {
  serve(defineFixture("tasteProfileBuild", respond(409, problem(409, "taste_no_seed"))));
  openApp("/profile/build");
  await startButton();

  start();

  expect(await screen.findByRole("link", { name: "Import my history" })).toHaveAttribute("href", "/import");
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

test("a build refused again says why, in place of why it stopped", async () => {
  serveJobs(stopped("taste_build_paused"));
  serve(defineFixture("tasteProfileBuild", respond(409, problem(409, "job_already_active"))));
  openApp("/profile");

  fireEvent.click(await screen.findByRole("button", { name: /Continue the build/ }));

  expect(await screen.findByText("Wait for the build under way to end, then try again.")).toBeVisible();
  expect(screen.getAllByRole("alert")).toHaveLength(1);
});

test("a build refused because another device started it shows that build", async () => {
  serveJobs(stopped("taste_build_paused"));
  server.use(
    mock.post(`${API}/taste-profiles`, () => {
      serveJobs(buildJob());
      return HttpResponse.json(problem(409, "job_already_active"), { status: 409 });
    }),
  );
  openApp("/profile");

  fireEvent.click(await screen.findByRole("button", { name: /Continue the build/ }));

  expect(await screen.findByRole("heading", { name: "Your profile is being built" })).toBeVisible();
});

test("a build that asks for another name leads to the form", async () => {
  serveJobs(stopped("taste_build_paused"));
  serve(defineFixture("tasteProfileBuild", respond(409, problem(409, "taste_profile_already_exists"))));
  openApp("/profile");

  fireEvent.click(await screen.findByRole("button", { name: /Continue the build/ }));

  expect(await screen.findByRole("link", { name: "Choose another name" })).toHaveAttribute("href", "/profile/build");
});

test("a build continued when the budget is spent says it once, under the button", async () => {
  serveJobs(stopped("taste_build_paused"));
  server.use(
    mock.post(`${API}/taste-profiles`, () => {
      weekBudget(1, "2027-01-04T12:00:00Z");
      return HttpResponse.json(problem(429, "llm_budget_exceeded"), { status: 429 });
    }),
  );
  openApp("/profile");

  fireEvent.click(await screen.findByRole("button", { name: /Continue the build/ }));

  expect(await screen.findByText(BLOCKED)).toBeVisible();
  // Why it had stopped stays, and no second block says what the button says.
  await vi.waitFor(() => expect(screen.getByRole("button", { name: /Continue the build/ })).toBeDisabled());
  expect(screen.getByRole("alert")).toHaveTextContent("The AI stopped on the way.");
});

test("a build paused by the budget is blocked while it is used up", async () => {
  weekBudget(1, "2099-01-05T12:00:00Z");
  serveJobs(stopped("llm_budget_exceeded", "2099-01-05T12:00:00Z"));

  openApp("/profile");

  expect(await screen.findByText(/It starts again on Monday, January 5\./)).toBeVisible();
  expect(screen.getByRole("button", { name: /Continue the build/ })).toBeDisabled();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("a build paused by the budget goes on once the budget has started again", async () => {
  serveJobs(stopped("llm_budget_exceeded"));

  openApp("/profile");

  expect(await screen.findByText(/Your AI budget had run out\./)).toBeVisible();
  expect(screen.getByRole("button", { name: /Continue the build/ })).toBeEnabled();
});

test("the focus follows a build that goes on, from the button to the title", async () => {
  serveJobs(stopped("taste_build_paused"));
  serveBuild();
  openApp("/profile");
  const button = await screen.findByRole("button", { name: /Continue the build/ });
  button.focus();

  fireEvent.click(button);

  await vi.waitFor(() => expect(screen.getByRole("heading", { name: "Your profile is being built" })).toHaveFocus());
});

test("a build paused until a date says when it can go on, without a button before then", async () => {
  vi.stubEnv("TZ", "Europe/Paris");
  serveJobs(stopped("rate_limited", "2099-01-04T11:00:00Z"));

  openApp("/profile");

  expect(await screen.findByText("The build can go on from Sunday, January 4 at 12:00 PM.")).toBeVisible();
  expect(screen.queryByRole("button", { name: /Continue/ })).not.toBeInTheDocument();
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

test("a profile left unfinished, whose job the API has forgotten, goes on with its title", async () => {
  serveProfiles(profile({ status: "building", title: "Quiet Orchard" }));
  const sent = serveBuild();
  openApp("/profile");

  fireEvent.click(await screen.findByRole("button", { name: /Continue the build/ }));

  expect(await screen.findByRole("heading", { name: "Your profile is being built" })).toBeVisible();
  expect(sent).toEqual([{ title: "Quiet Orchard" }]);
});

test("a profile left unfinished is not said to be paused while the jobs cannot be read", async () => {
  serveProfiles(profile({ status: "building" }));
  serve(defineFixture("jobList", respond(403, problem(403, "account_inactive"))));

  openApp("/");

  expect(await screen.findByRole("alert")).toHaveTextContent("This account is disabled. Please contact the team.");
  expect(screen.queryByRole("button", { name: /Continue the build/ })).not.toBeInTheDocument();
});

test("of two finished profiles, the default one is read, even when it is the older", async () => {
  // The newest first.
  serveProfiles(
    profile({ name: "old-harbour", is_default: false, created_at: "2027-01-01T11:00:00Z" }),
    profile({ name: "quiet-orchard", created_at: "2026-06-01T11:00:00Z" }),
  );
  const asked = serveReading(
    { personality_archetype: "The Patient Explorer" },
    { title: "Quiet Orchard", updated_at: "2027-01-03T11:00:00Z" },
  );

  openApp("/profile");

  expect(await screen.findByRole("heading", { level: 2, name: "The Patient Explorer" })).toBeVisible();
  expect(screen.getByText(/^Quiet Orchard · Default · 120 tracks · January 3$/)).toBeVisible();
  expect(asked).toEqual(["quiet-orchard"]);
});

const era = {
  era_label: "The jazz turn",
  started_on: "2021-03-01",
  ended_on: "2023-12-31",
  technical_fingerprint: {
    energy: 0.4,
    acousticness: 0.6,
    rhythmic_complexity: 0.4,
    atmospheric: 0.8,
    instrumentalness: 0.3,
  },
  dominant_moods: [] as string[],
};

test("a profile with holes shows what the AI filled, and no empty title", async () => {
  serveProfiles(profile());
  serveReading({ taste_timeline: [era] });

  openApp("/profile");

  // Without an archetype, the title of the profile takes its place.
  expect(await screen.findByRole("heading", { level: 2, name: "Night Harbour" })).toBeVisible();
  expect(screen.getByText(/^Default · 120 tracks/)).toBeVisible();
  expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual([
    "Night Harbour",
    "Your eras",
  ]);
  expect(screen.getByText("The jazz turn")).toBeVisible();
  expect(screen.getByText("Mar 2021 – Dec 2023")).toBeVisible();
  expect(screen.queryByText(/way of discovering/)).not.toBeInTheDocument();
});

test("a profile the AI left empty has its title, and no other", async () => {
  serveProfiles(profile());
  serveReading();

  openApp("/profile");

  expect(await screen.findByRole("heading", { level: 2, name: "Night Harbour" })).toBeVisible();
  expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
});

test("a mood that the AI put among the genres is not listed with them", async () => {
  serveProfiles(profile());
  serveReading({ current_vibe: { peaceful: 0.9, jazz: 0.4 }, core_identity: { melancholic: 0.6 } });

  openApp("/profile");

  const now = await screen.findByRole("region", { name: "Right now" });
  expect(
    within(now)
      .getAllByRole("listitem")
      .map((item) => item.textContent),
  ).toEqual(["Jazz"]);
  // Moods only: no title over an empty list.
  expect(screen.queryByRole("region", { name: "Since the beginning" })).not.toBeInTheDocument();
});

test("an era is said in its own months, wherever the device is", async () => {
  vi.stubEnv("TZ", "America/Los_Angeles");
  serveProfiles(profile());
  serveReading({ taste_timeline: [era] });

  openApp("/profile");

  expect(await screen.findByText("Mar 2021 – Dec 2023")).toBeVisible();
});

test.each([
  { language: "en", title: "Right now", genre: "Alternative rock", mood: "Peaceful · Dark" },
  { language: "fr", title: "En ce moment", genre: "Rock alternatif", mood: "Paisible · Sombre" },
  { language: "es", title: "Ahora mismo", genre: "Rock alternativo", mood: "Apacible · Oscuro" },
])("genres and moods are named in $language, the heaviest genre first", async ({ language, title, genre, mood }) => {
  await i18n.changeLanguage(language);
  serveProfiles(profile());
  serveReading({
    current_vibe: { "sea shanty": 0.2, "alternative-rock": 0.9, constructor: 0.1 },
    taste_timeline: [{ ...era, dominant_moods: ["peaceful", "dark"] }],
  });

  openApp("/profile");

  expect(await screen.findByText(mood)).toBeVisible();
  const genres = within(screen.getByRole("region", { name: title })).getAllByRole("listitem");
  // A genre the app does not know shows as it is.
  expect(genres.map((item) => item.textContent)).toEqual([genre, "sea shanty", "constructor"]);
});

test("everything the AI wrote is shown as text only", async () => {
  serveProfiles(profile());
  serveReading({
    personality_archetype: "<b>archetype</b>",
    musical_identity_summary: "<b>summary</b>",
    discovery_style: "<b>discovery</b>",
    life_phase_insights: ["<b>insight</b>"],
    core_identity: { "<b>genre</b>": 1 },
    taste_timeline: [{ ...era, era_label: "<b>era</b>", dominant_moods: ["<b>mood</b>"] }],
  });

  openApp("/profile");

  expect(await screen.findByRole("heading", { level: 2, name: "<b>archetype</b>" })).toBeVisible();
  for (const text of ["summary", "discovery", "insight", "genre", "era", "mood"]) {
    expect(screen.getByText(`<b>${text}</b>`), text).toBeVisible();
  }
});

test("the wait for the portrait of a ready profile is shown", async () => {
  serveProfiles(profile());
  const answer = deferred();
  server.use(
    mock.get(`${API}/taste-profiles/:name`, async () => {
      await answer.promise;
      return HttpResponse.json(problem(403, "account_inactive"), { status: 403 });
    }),
  );

  openApp("/profile");

  expect(await screen.findByRole("status", { name: "Loading" })).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  answer.resolve();
  expect(await screen.findByRole("alert")).toBeVisible();
});

test("the profile leads to a new playlist, and says that it costs", async () => {
  serveProfiles(profile());
  serveReading();

  openApp("/profile");

  const link = await screen.findByRole("link", { name: /New playlist/ });
  expect(link).toHaveAttribute("href", "/playlists/new");
  expect(link).toHaveAccessibleName(/uses your AI budget/);
});

test("a portrait that cannot be read is said on the profile, and can be asked again", async () => {
  serveProfiles(profile());
  serve(defineFixture("tasteProfileGet", respond(403, problem(403, "account_inactive"))));
  openApp("/profile");
  expect(await screen.findByRole("alert")).toHaveTextContent("This account is disabled. Please contact the team.");
  serveReading({ personality_archetype: "The Patient Explorer" });

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByRole("heading", { level: 2, name: "The Patient Explorer" })).toBeVisible();
});

test.each([
  { step: "not started", status: "pending" as const, progress: null, says: "Waiting to start", bar: null },
  {
    step: "reading the fourth era",
    status: "running" as const,
    progress: { step: "taste_periods" as const, attempt: null, done: 3, total: 8 },
    says: "Era 4 of 8",
    bar: "0.375",
  },
  {
    step: "done with the last era",
    status: "running" as const,
    progress: { step: "taste_periods" as const, attempt: null, done: 8, total: 8 },
    says: "Era 8 of 8",
    bar: "1",
  },
  {
    step: "writing the portrait",
    status: "running" as const,
    progress: { step: "taste_reflect" as const, attempt: null, done: null, total: null },
    says: "Writing your portrait",
    bar: null,
  },
  { step: "not named", status: "running" as const, progress: null, says: "Building your profile", bar: null },
])("a build $step is said in words on the profile", async ({ status, progress, says, bar }) => {
  serveJobs(buildJob({ status, progress }));

  openApp("/profile");

  expect(await screen.findByText(says, { selector: "p" })).toBeVisible();
  expect(screen.getByRole("progressbar", { name: "Your profile" }).getAttribute("value")).toBe(bar);
});

test("a build under way is the second step on Discover", async () => {
  serveJobs(buildJob({ progress: { step: "taste_periods", attempt: null, done: 0, total: 8 } }));

  openApp("/");

  await screen.findByText("Era 1 of 8", { selector: "p" });
  const second = screen.getAllByRole("listitem").filter((item) => item.closest("main"))[1];
  expect(second).toHaveAttribute("aria-current", "step");
  expect(second).toHaveTextContent("Era 1 of 8");
});

test("the end of a build watched on the profile is announced", async () => {
  serveJobs(buildJob());
  openApp("/profile");
  expect(await screen.findByText("Building your profile", { selector: "p" })).toBeVisible();

  serveJobs(buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }));
  serveProfiles(profile());
  serveReading();
  // As when the window gets the focus back.
  fireEvent(window, new Event("visibilitychange"));

  expect(await screen.findByText("Your profile is ready", { selector: "output" })).toBeInTheDocument();
});

test("a build that is done is not said to be paused when the profiles cannot be read again", async () => {
  serveReading();
  serveProfiles(profile({ status: "building" }));
  serveJobs(buildJob());
  openApp("/profile");
  expect(await screen.findByText("Building your profile", { selector: "p" })).toBeVisible();

  serveJobs(buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }));
  serve(defineFixture("tasteProfileList", respond(403, problem(403, "account_inactive"))));
  fireEvent(window, new Event("visibilitychange"));

  expect(await screen.findByRole("heading", { level: 2, name: "Night Harbour" })).toBeVisible();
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
  serveProfiles(profile());
  serveReading({}, { title: "<img src=x onerror=alert(1)>" });

  openApp("/profile");

  expect(await screen.findByText("<img src=x onerror=alert(1)>")).toBeVisible();
});

test("a portrait that cannot be read leaves the buttons of a ready profile", async () => {
  serveProfiles(profile());
  serve(defineFixture("tasteProfileGet", respond(403, problem(403, "account_inactive"))));

  openApp("/");

  expect(await screen.findByRole("heading", { level: 2, name: "Your profile is ready" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Read my profile" })).toBeVisible();
  expect(screen.getByRole("link", { name: /Create my first playlist/ })).toBeVisible();
});

function failedImport(): TrackHistoryImportJobResponse {
  return {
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
}

test("an import that failed after the build is still said", async () => {
  // The newest first.
  serveJobs(failedImport(), buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }));
  serveProfiles(profile());

  openApp("/");

  expect(await screen.findByRole("heading", { name: "Your history was not imported" })).toBeVisible();
});

test("a profile built from the history already there leaves a failed import behind", async () => {
  // The newest first.
  serveJobs(buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }), failedImport());
  serveProfiles(profile());
  servePortrait(null, null);

  openApp("/");

  expect(await screen.findByRole("heading", { level: 2, name: "Your profile is ready" })).toBeVisible();
});

test.each([
  { address: "/", where: "Discover", shows: "Let's start with your listening" },
  { address: "/profile", where: "the profile", shows: "Your musical portrait" },
])("profiles that cannot be read are said on $where, and can be asked again", async ({ address, shows }) => {
  serve(defineFixture("tasteProfileList", respond(403, problem(403, "account_inactive"))));
  openApp(address);
  expect(await screen.findByRole("alert")).toHaveTextContent("This account is disabled. Please contact the team.");
  server.resetHandlers();
  server.use(mock.get(`${API}/tracks`, () => HttpResponse.json({ items: [] })));

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByRole("heading", { level: 2, name: shows })).toBeVisible();
});

test("with a history and no profile, the profile leads to the build", async () => {
  openApp("/profile");

  expect(await screen.findByRole("link", { name: "Build my profile" })).toHaveAttribute("href", "/profile/build");
  expect(screen.getByText(/Your history is there: build your profile\./)).toBeVisible();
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
  serveReading();
  serveJobs(stopped("taste_build_paused"));
  serveProfiles(profile());

  openApp("/profile");

  expect(await screen.findByRole("heading", { level: 2, name: "Night Harbour" })).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("a build that is done is ready, even when the profiles still say it is being built", async () => {
  serveReading();
  serveProfiles(profile({ status: "building" }));
  serveJobs(buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }));

  openApp("/profile");

  expect(await screen.findByRole("heading", { level: 2, name: "Night Harbour" })).toBeVisible();
});

test("a build paused by the budget is not said to be able to go on while the budget cannot be read", async () => {
  serve(defineFixture("llmBudgetList", respond(403, problem(403, "account_inactive"))));
  serveJobs(stopped("llm_budget_exceeded", "2099-01-05T12:00:00Z"));

  openApp("/profile");

  expect(await screen.findByRole("alert")).toHaveTextContent("Your AI budget is used up.");
  expect(screen.getByText(/The build can go on from Monday, January 5/)).toBeVisible();
  expect(screen.queryByRole("button", { name: /Continue/ })).not.toBeInTheDocument();
});

test("a budget refusal that the budget does not confirm is said to a build that goes on", async () => {
  serveJobs(stopped("llm_budget_exceeded"));
  serve(defineFixture("tasteProfileBuild", respond(429, problem(429, "llm_budget_exceeded"))));
  openApp("/profile");
  expect(await screen.findByText(/Your AI budget had run out\./)).toBeVisible();

  fireEvent.click(screen.getByRole("button", { name: /Continue the build/ }));

  expect(await screen.findByRole("alert")).toHaveTextContent("Your AI budget is used up.");
  expect(screen.queryByText(/had run out/)).not.toBeInTheDocument();
});

test("the focus stays with a build that went on, until it is ready", async () => {
  serveJobs(stopped("taste_build_paused"));
  serveBuild();
  servePortrait(null, null);
  openApp("/");
  const button = await screen.findByRole("button", { name: /Continue the build/ });
  button.focus();
  fireEvent.click(button);
  await vi.waitFor(() => expect(screen.getByRole("heading", { name: "Your profile is being built" })).toHaveFocus());

  serveJobs(buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }));
  serveProfiles(profile());
  fireEvent(window, new Event("visibilitychange"));

  await vi.waitFor(() => expect(screen.getByRole("heading", { name: "Your profile is ready" })).toHaveFocus());
});

test("the focus goes to the portrait of a build that went on from the profile", async () => {
  serveJobs(stopped("taste_build_paused"));
  serveBuild();
  serveReading({ personality_archetype: "The Patient Explorer" });
  openApp("/profile");
  const button = await screen.findByRole("button", { name: /Continue the build/ });
  button.focus();
  fireEvent.click(button);
  await vi.waitFor(() => expect(screen.getByRole("heading", { name: "Your profile is being built" })).toHaveFocus());

  serveJobs(buildJob({ status: "done", result: { name: "night-harbour", tracks_count: 120 } }));
  serveProfiles(profile());
  fireEvent(window, new Event("visibilitychange"));

  await vi.waitFor(() => expect(screen.getByRole("heading", { name: "The Patient Explorer" })).toHaveFocus());
});
