import { readFileSync } from "node:fs";

import { fireEvent, screen, within } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import {
  GenreTag,
  type PlaylistResponse,
  type PlaylistTrackResponse,
} from "../../src/api/generated/museflow.schemas.ts";
import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { createQueryClient } from "../../src/queryClient.ts";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";
import { deferred } from "./deferred.ts";

const API = "http://api.test/api/v1";
const ADDRESS = "/playlists/1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a21";
const LARGE = "https://i.scdn.co/image/large";
const SMALL = "https://i.scdn.co/image/small";

beforeEach(async () => {
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
});

const track = (name: string, providerId: string, score: number | null = null): PlaylistTrackResponse => ({
  id: providerId,
  name,
  artists: ["Aurora Pines", "Lumen Atlas"],
  album_name: "Northern Hours",
  score,
  provider_links: [{ provider: "spotify", provider_id: providerId, url: "https://open.spotify.com/track/x" }],
});

const playlist = (changes: Partial<PlaylistResponse> = {}): PlaylistResponse => ({
  id: "1f0c1a6e-5a0e-4c43-9d57-0d6f2f6b7a21",
  title: "Slow summer night",
  type: "discovery",
  provider: "spotify",
  provider_id: "made",
  url: "https://open.spotify.com/playlist/made",
  cover_provider_id: "one",
  dominant_genre: "jazz",
  prompt: null,
  focus: "expansion",
  verdict: null,
  verdict_reason: null,
  created_at: "2027-01-01T11:00:00Z",
  reasoning: "Your evenings lean to slow jazz.",
  profile_id: null,
  profile_name: null,
  tracks: [],
  ...changes,
});

// A cover says nothing: it is found as a picture for show only.
const covers = () => screen.queryAllByRole("presentation").map((image) => image.getAttribute("src"));

const title = () => screen.findByRole("heading", { level: 1, name: "Slow summer night" });

test("a playlist counts what is left to rate, and shows each score and cover at its place", async () => {
  serve(
    defineFixture("playlistGet", playlist({ tracks: [track("Glass Meridian", "one"), track("Longitude", "two", 8)] })),
  );
  serve(
    defineFixture("trackCoverList", {
      provider: "spotify",
      covers: { one: { small: SMALL, large: LARGE }, two: null },
    }),
  );

  openApp(ADDRESS);

  expect(await screen.findByText("2 tracks · 1 to rate")).toBeVisible();
  // The large one for the playlist, the small one for its track; the second track has none.
  await expect.poll(covers).toEqual([LARGE, SMALL]);
  const [first, second] = within(screen.getByRole("main")).getAllByRole("listitem");
  expect(first).toHaveTextContent("Glass Meridian");
  expect(first).toHaveTextContent("Aurora Pines, Lumen Atlas");
  expect(first).toHaveTextContent("to rate");
  // The small image is in the first row: as there are only two images, the second row has none.
  expect(first).toContainElement(screen.getAllByRole("presentation")[1] ?? null);
  expect(second).toHaveTextContent("Longitude");
  expect(second).toHaveTextContent("Rated 8 out of 10");
});

test("a playlist all rated says so, a score of 0 counting as a rating", async () => {
  serve(defineFixture("playlistGet", playlist({ tracks: [track("Longitude", "two", 0)] })));
  serve(defineFixture("trackCoverList", { provider: "spotify", covers: { one: null, two: null } }));

  openApp(ADDRESS);

  expect(await screen.findByText("1 track · all rated")).toBeVisible();
  expect(screen.getByText("Rated 0 out of 10")).toBeInTheDocument();
});

test("a playlist made without a reason offers none", async () => {
  serve(defineFixture("playlistGet", playlist({ reasoning: null, tracks: [track("Longitude", "two")] })));
  serve(defineFixture("trackCoverList", { provider: "spotify", covers: { one: null, two: null } }));

  openApp(ADDRESS);

  expect(await screen.findByText("Longitude")).toBeVisible();
  expect(screen.queryByText("Why these tracks?")).not.toBeInTheDocument();
});

test("the screen says that it loads until the playlist is there", async () => {
  const answer = deferred();
  server.use(
    mock.get(`${API}/playlists/:id`, async () => {
      await answer.promise;
      return HttpResponse.json(playlist({ cover_provider_id: null }));
    }),
  );
  openApp(ADDRESS);
  expect(await screen.findByRole("status", { name: "Loading" })).toBeVisible();

  answer.resolve();

  expect(await title()).toBeVisible();
  expect(screen.queryByRole("status", { name: "Loading" })).not.toBeInTheDocument();
});

test("everything the AI and the provider wrote is shown as text only", async () => {
  const written = "<img src=x onerror=alert(1)>";
  const hostile = { ...track(written, "one"), artists: [written], provider_links: [] };
  serve(
    defineFixture(
      "playlistGet",
      playlist({ title: written, reasoning: written, cover_provider_id: null, tracks: [hostile] }),
    ),
  );

  openApp(ADDRESS);

  expect(await screen.findByRole("heading", { level: 1, name: written })).toBeVisible();
  // The title, the name, the artist and the reason.
  expect(screen.getAllByText(written)).toHaveLength(4);
  expect(covers()).toEqual([]);
});

test("a playlist without a cover shows a plain square in its place", async () => {
  serve(
    defineFixture(
      "playlistGet",
      playlist({ cover_provider_id: null, tracks: [track("Glass Meridian", "one"), track("Longitude", "two")] }),
    ),
  );
  serve(
    defineFixture("trackCoverList", {
      provider: "spotify",
      covers: { one: { small: SMALL, large: LARGE }, two: { small: SMALL, large: LARGE } },
    }),
  );

  openApp(ADDRESS);

  // Those of the two tracks, and none for the playlist.
  await expect.poll(covers).toEqual([SMALL, SMALL]);
});

test("a playlist with nothing to find a cover by asks for none", async () => {
  let asked = 0;
  server.use(
    mock.get(`${API}/tracks/covers`, () => {
      asked += 1;
      return HttpResponse.json({ provider: "spotify", covers: {} });
    }),
  );
  const bare = { ...track("Glass Meridian", "one"), provider_links: [] };
  serve(defineFixture("playlistGet", playlist({ cover_provider_id: null, tracks: [bare] })));
  const queryClient = createQueryClient();

  openApp(ADDRESS, queryClient);

  expect(await screen.findByText("Glass Meridian")).toBeVisible();
  await expect.poll(() => queryClient.isFetching()).toBe(0);
  expect(asked).toBe(0);
  expect(covers()).toEqual([]);
});

test("the list does not wait for the covers", async () => {
  const answer = deferred();
  server.use(
    mock.get(`${API}/tracks/covers`, async () => {
      await answer.promise;
      return HttpResponse.json({ provider: "spotify", covers: { one: { small: SMALL, large: LARGE }, two: null } });
    }),
  );
  serve(defineFixture("playlistGet", playlist({ tracks: [track("Glass Meridian", "one")] })));
  openApp(ADDRESS);
  expect(await screen.findByText("Glass Meridian")).toBeVisible();
  expect(covers()).toEqual([]);

  answer.resolve();

  await expect.poll(covers).toEqual([LARGE, SMALL]);
});

test("covers that do not come leave the list as it is", async () => {
  let isAsked = false;
  server.use(
    mock.get(`${API}/tracks/covers`, () => {
      isAsked = true;
      return HttpResponse.json(problem(503, "authentication_unavailable"), { status: 503 });
    }),
  );
  serve(defineFixture("playlistGet", playlist({ tracks: [track("Glass Meridian", "one")] })));
  const queryClient = createQueryClient();

  openApp(ADDRESS, queryClient);

  expect(await screen.findByText("Glass Meridian")).toBeVisible();
  await expect.poll(() => isAsked).toBe(true);
  // The reading of the covers has ended, in failure.
  await expect.poll(() => queryClient.isFetching()).toBe(0);
  expect(screen.getByText("Glass Meridian")).toBeVisible();
  expect(covers()).toEqual([]);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("a cover the API had no time to read is asked for again", async () => {
  let asked = 0;
  server.use(
    mock.get(`${API}/tracks/covers`, () => {
      asked += 1;
      // The first answer leaves the track out.
      const found = asked === 1 ? {} : { one: { small: SMALL, large: LARGE } };
      return HttpResponse.json({ provider: "spotify", covers: found });
    }),
  );
  serve(defineFixture("playlistGet", playlist({ tracks: [track("Glass Meridian", "one")] })));

  openApp(ADDRESS);

  await expect.poll(covers, { timeout: 4000 }).toEqual([LARGE, SMALL]);
});

test("a cover that never comes is asked for a few times, then its square stays", async () => {
  // The test moves the clock itself, as minutes on the screen would.
  vi.useFakeTimers({ shouldAdvanceTime: true });
  let asked = 0;
  server.use(
    mock.get(`${API}/tracks/covers`, () => {
      asked += 1;
      return HttpResponse.json({ provider: "spotify", covers: {} });
    }),
  );
  serve(defineFixture("playlistGet", playlist({ tracks: [track("Glass Meridian", "one")] })));
  openApp(ADDRESS);
  await expect.poll(() => asked).toBe(1);

  await vi.advanceTimersByTimeAsync(60_000);

  expect(asked).toBe(4);
  expect(covers()).toEqual([]);
  vi.useRealTimers();
});

test("a long playlist asks for the covers the API gives in one call", async () => {
  let ids: string[] = [];
  server.use(
    mock.get(`${API}/tracks/covers`, ({ request }) => {
      ids = new URL(request.url).searchParams.getAll("ids");
      return HttpResponse.json({ provider: "spotify", covers: Object.fromEntries(ids.map((id) => [id, null])) });
    }),
  );
  const tracks = Array.from({ length: 101 }, (_, index) => track(`Track ${index}`, `id-${index}`));
  serve(defineFixture("playlistGet", playlist({ cover_provider_id: null, tracks })));

  openApp(ADDRESS);

  await expect.poll(() => ids).toHaveLength(100);
});

test("a playlist with no track says so, and offers a new one", async () => {
  serve(defineFixture("playlistGet", playlist({ cover_provider_id: null, tracks: [] })));

  openApp(ADDRESS);

  expect(await screen.findByRole("heading", { level: 2, name: "No tracks in this playlist" })).toBeVisible();
  expect(screen.getByText("0 tracks")).toBeVisible();
  expect(screen.getByRole("link", { name: "New playlist" })).toHaveAttribute("href", "/playlists/new");
});

test("an image that cannot load gives way to its square", async () => {
  serve(defineFixture("playlistGet", playlist({ cover_provider_id: null, tracks: [track("Glass Meridian", "one")] })));
  serve(defineFixture("trackCoverList", { provider: "spotify", covers: { one: { small: SMALL, large: LARGE } } }));
  openApp(ADDRESS);
  await expect.poll(covers).toEqual([SMALL]);

  // As an image that is gone, or that the security policy refuses.
  fireEvent.error(screen.getByRole("presentation"));

  expect(covers()).toEqual([]);
});

test.each([
  { url: "http://open.spotify.com/playlist/made" },
  { url: "javascript:alert(1)" },
  { url: "spotify:playlist:made" },
])("an address that is not https, as $url, is not offered", async ({ url }) => {
  serve(defineFixture("playlistGet", playlist({ url, cover_provider_id: null, tracks: [] })));

  openApp(ADDRESS);

  expect(await title()).toBeVisible();
  expect(screen.queryByRole("link", { name: /Open in Spotify/ })).not.toBeInTheDocument();
});

test("another user's playlist says that the page does not exist", async () => {
  serve(defineFixture("playlistGet", respond(404, problem(404, "playlist_not_found"))));

  openApp(ADDRESS);

  expect(await screen.findByRole("heading", { level: 1, name: "This page does not exist" })).toBeVisible();
});

test("an address that is no identifier says that the page does not exist", async () => {
  openApp("/playlists/..%2F..%2Fusers%2Fme");

  expect(await screen.findByRole("heading", { level: 1, name: "This page does not exist" })).toBeVisible();
});

test("a playlist that cannot be read says so, and is read again on demand", async () => {
  let isDown = true;
  server.use(
    mock.get(`${API}/playlists/:id`, () =>
      isDown ? HttpResponse.error() : HttpResponse.json(playlist({ cover_provider_id: null, tracks: [] })),
    ),
  );
  openApp(ADDRESS);
  expect(await screen.findByRole("alert")).toHaveTextContent("We cannot reach MuseFlow.");
  expect(screen.getByRole("heading", { level: 1, name: "Your playlist" })).toBeVisible();

  isDown = false;
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await title()).toBeVisible();
});

test("each colour of the band is named after a genre of the API: a misspelt one would leave the band neutral", () => {
  const styles = readFileSync("src/styles.css", "utf8");

  const named = [...styles.matchAll(/\.band\[data-genre="([^"]+)"\]/g)].map(([, genre]) => genre);

  expect(named).not.toHaveLength(0);
  expect(Object.values(GenreTag)).toEqual(expect.arrayContaining(named));
});
