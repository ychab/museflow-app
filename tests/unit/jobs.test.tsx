import { act, fireEvent, screen, within } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import type { TrackHistoryImportJobResponse } from "../../src/api/generated/museflow.schemas.ts";
import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { server } from "./api/server.ts";
import { openApp } from "./app.tsx";

const API = "http://api.test/api/v1";

beforeEach(async () => {
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function importJob(changes: Partial<TrackHistoryImportJobResponse> = {}): TrackHistoryImportJobResponse {
  return {
    id: "1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a11",
    kind: "track_history_import",
    status: "running",
    error: null,
    progress: null,
    created_at: "2027-01-01T10:00:00Z",
    started_at: "2027-01-01T10:00:00Z",
    finished_at: null,
    input: { provider: "spotify", min_ms_played: 30_000, purge: false },
    result: null,
    ...changes,
  };
}

const saving = (done: number) => ({ step: "history_save" as const, attempt: null, done, total: 3214 });

function finished(tracks: number, plays: number) {
  return importJob({
    status: "done",
    finished_at: new Date().toISOString(),
    result: {
      items_read: plays,
      items_skipped_no_timestamp: 0,
      items_skipped_short_play: 0,
      items_skipped_no_track_id: 0,
      unique_track_ids: tracks,
      tracks_already_known: 0,
      plays_total: plays,
      plays_created: plays,
      skips_total: 0,
      skips_created: 0,
      tracks_created: tracks,
      tracks_purged: 0,
    },
  });
}

function failed(
  code: "archive_invalid" | "history_invalid_format" | "unexpected" | "stalled",
  retryAt: string | null = null,
) {
  return importJob({ status: "failed", error: { code, retry_at: retryAt, message: "Never shown" } });
}

/** The API holds one import: the test moves it forward, and reads how often it was asked for. */
function serveImport(first: TrackHistoryImportJobResponse, { retryAfter = "5" } = {}) {
  const api = { job: first, usedShare: 0, readings: 0, budgetReadings: 0, trackReadings: 0 };
  server.use(
    mock.get(`${API}/jobs`, () => HttpResponse.json({ items: [api.job] })),
    mock.get(`${API}/jobs/:id`, () => {
      api.readings += 1;
      const ended = api.job.status === "done" || api.job.status === "failed";
      return HttpResponse.json(api.job, ended ? {} : { headers: { "Retry-After": retryAfter } });
    }),
    mock.get(`${API}/llm-budgets`, () => {
      api.budgetReadings += 1;
      return HttpResponse.json({
        items: [{ period: "week", used_share: api.usedShare, resets_at: "2027-01-08T00:00:00Z" }],
      });
    }),
    mock.get(`${API}/tracks`, () => {
      api.trackReadings += 1;
      return HttpResponse.json({ items: [], next_cursor: null });
    }),
  );
  return api;
}

/** Time passes, as the user waits. */
async function wait(seconds: number) {
  await act(() => vi.advanceTimersByTimeAsync(seconds * 1000));
}

test.each([
  {
    what: "waiting to start",
    job: importJob({ status: "pending", started_at: null }),
    words: "Waiting to start",
  },
  { what: "running with no step told", job: importJob(), words: "Importing your history" },
  {
    what: "at a step the app does not know",
    job: importJob({ progress: { step: "enrich_tracks", attempt: null, done: null, total: null } }),
    words: "Importing your history",
  },
  {
    what: "reading the files",
    job: importJob({ progress: { step: "history_read", attempt: null, done: 1, total: 4 } }),
    words: "Reading your files: 1 of 4",
  },
  {
    what: "saving the tracks",
    job: importJob({ progress: saving(1240) }),
    words: "1,240 tracks saved of 3,214",
  },
  { what: "with a single track saved", job: importJob({ progress: saving(1) }), words: "1 track saved of 3,214" },
])("an import $what says so on Discover", async ({ job, words }) => {
  serveImport(job);

  openApp("/");

  expect(await screen.findByRole("heading", { name: "Your history is being imported" })).toBeVisible();
  expect(within(screen.getByRole("main")).getByText(words, { selector: "li p" })).toBeVisible();
  expect(screen.getByRole("progressbar", { name: "Your history" })).toBeVisible();
  expect(screen.queryByRole("link", { name: "I have my Spotify file" })).not.toBeInTheDocument();
});

test("the bar has an end only when the API gives a count", async () => {
  const api = serveImport(importJob());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/");
  expect(await screen.findByRole("progressbar", { name: "Your history" })).not.toHaveAttribute("value");

  api.job = importJob({ progress: saving(1607) });
  await wait(5);

  expect(screen.getByRole("progressbar", { name: "Your history" })).toHaveAttribute("value", "0.5");
});

test("a screen reader hears the step and each quarter, not each reading", async () => {
  const api = serveImport(importJob({ progress: saving(10) }));
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/");
  await screen.findByText("10 tracks saved of 3,214");
  const announced = screen.getByText("Saving your tracks", { selector: "output" });

  api.job = importJob({ progress: saving(700) });
  await wait(5);
  await screen.findByText("700 tracks saved of 3,214");
  expect(announced).toHaveTextContent(/^Saving your tracks$/);

  api.job = importJob({ progress: saving(900) });
  await wait(5);
  await screen.findByText("900 tracks saved of 3,214");
  expect(announced).toHaveTextContent(/^Saving your tracks: 25%$/);

  api.job = finished(3214, 41_870);
  await wait(5);
  await screen.findByRole("heading", { name: "3,214 tracks found" });
  expect(announced).toHaveTextContent(/^3,214 tracks found$/);
});

test("a job is read at the pace the API asks for, until it ends", async () => {
  const api = serveImport(importJob(), { retryAfter: "20" });
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/");
  await vi.waitFor(() => expect(api.readings).toBe(1));

  await wait(19);
  expect(api.readings).toBe(1);
  await wait(2);
  expect(api.readings).toBe(2);

  api.job = finished(3214, 41_870);
  await wait(20);
  expect(api.readings).toBe(3);
  await wait(60);
  expect(api.readings).toBe(3);
});

test("a job is read every 5 seconds when the API names no pace, even after a reading that failed", async () => {
  const api = serveImport(importJob(), { retryAfter: "" });
  let failures = 1;
  server.use(
    mock.get(`${API}/jobs/:id`, () => {
      api.readings += 1;
      return failures-- > 0 ? HttpResponse.error() : HttpResponse.json(api.job);
    }),
  );
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/");
  await vi.waitFor(() => expect(api.readings).toBe(1));

  await wait(6);
  expect(api.readings).toBe(2);
  await wait(5);
  expect(api.readings).toBe(3);
});

test("another kind of job that ends marks the entry of what it makes, and the budget is read again", async () => {
  const api = serveImport(importJob());
  const profileJob = (status: "running" | "done") => ({
    ...importJob({ status }),
    kind: "taste_build",
    input: { name: "my-profile", title: "My profile", rated_only: false },
  });
  let profile = profileJob("running");
  server.use(
    mock.get(`${API}/jobs`, () => HttpResponse.json({ items: [profile] })),
    mock.get(`${API}/jobs/:id`, () => HttpResponse.json(profile, { headers: { "Retry-After": "5" } })),
  );
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/rate");
  await screen.findByRole("link", { name: "AI 0% used this week. Details" });
  const budgetReadings = api.budgetReadings;

  profile = profileJob("done");
  await wait(6);

  expect(await screen.findByRole("link", { name: "Profile, something new" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Discover" })).toBeVisible();
  expect(api.budgetReadings).toBeGreaterThan(budgetReadings);
});

test("with a former import still listed, Discover follows the latest one", async () => {
  const api = serveImport(importJob());
  const former = { ...finished(12, 40), id: "9d2b7c51-3f0e-4a2b-8a55-1c9d0e4f7a22" };
  server.use(mock.get(`${API}/jobs`, () => HttpResponse.json({ items: [api.job, former] })));
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/");
  await screen.findByRole("heading", { name: "Your history is being imported" });

  api.job = finished(3214, 41_870);
  await wait(6);

  expect(await screen.findByRole("heading", { name: "3,214 tracks found" })).toBeVisible();
});

test("another account that logs in finds nothing of the former one's running import, and no mark", async () => {
  const api = serveImport(importJob());
  openApp("/rate");
  await vi.waitFor(() => expect(api.readings).toBe(1));
  const other = { ...importJob(), id: "9d2b7c51-3f0e-4a2b-8a55-1c9d0e4f7a22" };
  let otherReadings = 0;
  server.use(
    mock.get(`${API}/jobs`, () => HttpResponse.json({ items: [other, finished(3214, 41_870)] })),
    mock.get(`${API}/jobs/${other.id}`, () => {
      otherReadings += 1;
      return HttpResponse.json(other);
    }),
  );

  await act(() => openSession({ access_token: "b", refresh_token: "s", expires_in: 900 }));
  // Followed: the list of the new account is read.
  await vi.waitFor(() => expect(otherReadings).toBe(1));

  expect(screen.getByRole("link", { name: "Discover" })).toBeVisible();
});

test("another account that logs in does not see the mark the former one had", async () => {
  const api = serveImport(importJob());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/rate");
  await vi.waitFor(() => expect(api.readings).toBe(1));
  api.job = finished(3214, 41_870);
  await wait(5);
  await screen.findByRole("link", { name: "Discover, something new" });
  server.use(mock.get(`${API}/jobs`, () => HttpResponse.json({ items: [] })));

  await act(() => openSession({ access_token: "b", refresh_token: "s", expires_in: 900 }));

  expect(await screen.findByRole("link", { name: "Discover" })).toBeVisible();
  expect(screen.queryByRole("link", { name: "Discover, something new" })).not.toBeInTheDocument();
});

test("a mark not yet seen is still there on Your data and back", async () => {
  const api = serveImport(importJob());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  const router = openApp("/rate");
  await vi.waitFor(() => expect(api.readings).toBe(1));
  api.job = finished(3214, 41_870);
  await wait(5);
  await screen.findByRole("link", { name: "Discover, something new" });

  await act(() => router.navigate({ to: "/privacy" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Your data" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Discover, something new" })).toBeVisible();

  await act(() => router.navigate({ to: "/rate" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Rate" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Discover, something new" })).toBeVisible();
});

test("an import that fails while the user is elsewhere marks Discover, and is read no more", async () => {
  const api = serveImport(importJob());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/rate");
  await vi.waitFor(() => expect(api.readings).toBe(1));
  const budgetReadings = api.budgetReadings;

  api.job = failed("archive_invalid");
  await wait(5);
  const marked = await screen.findByRole("link", { name: "Discover, something new" });
  expect(screen.getByText("Discover, something new", { selector: "output" })).toBeInTheDocument();
  expect(api.budgetReadings).toBeGreaterThan(budgetReadings);
  await wait(60);
  expect(api.readings).toBe(2);
  fireEvent.click(marked);

  expect(await screen.findByRole("alert")).toHaveTextContent("This file is not a ZIP that can be read.");
});

test("an import that found no track says so, and another file can be chosen", async () => {
  serveImport(finished(0, 0));

  openApp("/");

  expect(await screen.findByRole("heading", { name: "No listening found in your file" })).toBeVisible();
  expect(screen.getByRole("link", { name: "I have my Spotify file" })).toHaveAttribute("href", "/import");
});

test("a history that cannot be read leads to how to ask for a new file", async () => {
  serveImport(failed("history_invalid_format"));

  openApp("/");

  expect(await screen.findByRole("link", { name: "How do I get it?" })).toHaveAttribute("href", "/import/request");
});

test("a hidden tab reads nothing, and catches up as soon as it is back", async () => {
  const api = serveImport(importJob());
  const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/");
  await vi.waitFor(() => expect(api.readings).toBe(1));

  visibility.mockReturnValue("hidden");
  fireEvent(window, new Event("visibilitychange"));
  await wait(60);
  expect(api.readings).toBe(1);

  api.job = finished(3214, 41_870);
  visibility.mockReturnValue("visible");
  fireEvent(window, new Event("visibilitychange"));

  expect(await screen.findByRole("heading", { name: "3,214 tracks found" })).toBeVisible();
});

test("when the import ends, Discover says what was found, and the budget in sight and the tracks are read again", async () => {
  const api = serveImport(importJob());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/");
  await screen.findByRole("heading", { name: "Your history is being imported" });
  expect(screen.getByRole("link", { name: "AI 0% used this week. Details" })).toBeVisible();
  const trackReadings = api.trackReadings;

  api.job = finished(3214, 41_870);
  api.usedShare = 0.13;
  await wait(5);

  expect(await screen.findByRole("heading", { name: "3,214 tracks found" })).toBeVisible();
  expect(screen.getByText(/^And 41,870 listens\./)).toBeVisible();
  expect(screen.getByText("Imported today")).toBeVisible();
  expect(await screen.findByRole("link", { name: "AI 13% used this week. Details" })).toBeVisible();
  expect(api.trackReadings).toBeGreaterThan(trackReadings);
  // Seen at once: the user is on Discover.
  expect(screen.getByRole("link", { name: "Discover" })).toBeVisible();
});

test("an import that ends while the user is elsewhere marks Discover, until it is opened", async () => {
  const api = serveImport(importJob());
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openApp("/rate");
  await vi.waitFor(() => expect(api.readings).toBe(1));

  api.job = finished(3214, 41_870);
  await wait(5);
  fireEvent.click(await screen.findByRole("link", { name: "Discover, something new" }));

  expect(await screen.findByRole("heading", { name: "3,214 tracks found" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Discover" })).toBeVisible();
  fireEvent.click(screen.getByRole("link", { name: "Rate" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Rate" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Discover" })).toBeVisible();
});

test("an import already over when the app opens marks nothing", async () => {
  const api = serveImport(importJob());
  // A second job, still running: once it is followed, the list has been read.
  const former = { ...finished(3214, 41_870), id: "9d2b7c51-3f0e-4a2b-8a55-1c9d0e4f7a22" };
  server.use(mock.get(`${API}/jobs`, () => HttpResponse.json({ items: [api.job, former] })));

  openApp("/rate");
  await vi.waitFor(() => expect(api.readings).toBe(1));

  expect(screen.getByRole("link", { name: "Discover" })).toBeVisible();
});

test("a history whose import the API no longer has is said imported, with no figure", async () => {
  server.use(mock.get(`${API}/tracks`, () => HttpResponse.json({ items: [{}], next_cursor: null })));

  openApp("/");

  expect(await screen.findByRole("heading", { name: "Your history is imported" })).toBeVisible();
  expect(screen.getByText("Imported")).toBeVisible();
  expect(screen.getByRole("main")).not.toHaveTextContent(/\d tracks/);
});

test.each([
  {
    what: "with no date",
    job: failed("archive_invalid"),
    why: "This file is not a ZIP that can be read.",
  },
  {
    what: "whose date has passed",
    job: failed("stalled", "2020-01-01T00:00:00Z"),
    why: "It stopped before the end. Start again.",
  },
  { what: "for a reason the app does not know", job: failed("unexpected"), why: "Something went wrong on our side." },
  { what: "with no reason told", job: importJob({ status: "failed" }), why: "Something went wrong on our side." },
])("a failed import $what says why, and can start again", async ({ job, why }) => {
  serveImport(job);

  openApp("/");

  expect(await screen.findByRole("heading", { name: "Your history was not imported" })).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent(why);
  expect(screen.getByRole("link", { name: "Start again" })).toHaveAttribute("href", "/import");
});

test("a failed import that can only start again later says when, with no button", async () => {
  serveImport(failed("stalled", "2099-03-05T12:00:00Z"));

  openApp("/");

  expect(await screen.findByText(/^You can start again on Thursday, March 5 at \d{1,2}:00\s[AP]M\.$/)).toBeVisible();
  expect(screen.getByRole("alert")).toHaveTextContent("It stopped before the end.");
  expect(screen.queryByRole("link", { name: "Start again" })).not.toBeInTheDocument();
});

test("jobs that cannot be read are said to a user with no history, who can ask again", async () => {
  server.use(mock.get(`${API}/jobs`, () => HttpResponse.error()));
  openApp("/");
  expect(await screen.findByRole("alert")).toHaveTextContent("We cannot reach MuseFlow.");
  server.resetHandlers();

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByRole("heading", { name: "Let's start with your listening" })).toBeVisible();
});

test("jobs that cannot be read hide nothing from a user who has a history", async () => {
  server.use(
    mock.get(`${API}/tracks`, () => HttpResponse.json({ items: [{}], next_cursor: null })),
    mock.get(`${API}/jobs`, () => HttpResponse.error()),
  );

  openApp("/");

  expect(await screen.findByRole("heading", { name: "Your history is imported" })).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
