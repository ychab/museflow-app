import { fireEvent, screen } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test } from "vitest";

import type { PlaylistResponse, PlaylistTrackResponse } from "../../src/api/generated/museflow.schemas.ts";
import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";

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
  tracks: [track("Glass Meridian", "one"), track("Longitude", "two", 8)],
  ...changes,
});

/** The covers of the two tracks, as the API gives them. */
function serveCovers() {
  serve(
    defineFixture("trackCoverList", {
      provider: "spotify",
      covers: { one: { small: SMALL, large: LARGE }, two: null },
    }),
  );
}

// A cover says nothing: it is found as a picture for show only.
const covers = () => screen.queryAllByRole("presentation").map((image) => image.getAttribute("src"));

const title = () => screen.findByRole("heading", { level: 1, name: "Slow summer night" });

test("a playlist shows its tracks, what is left to rate, its reason and the way to Spotify", async () => {
  serve(defineFixture("playlistGet", playlist()));
  serveCovers();

  openApp(ADDRESS);

  expect(await title()).toBeVisible();
  expect(screen.getByText("2 tracks · 1 to rate")).toBeVisible();
  expect(screen.getByText("Glass Meridian")).toBeVisible();
  expect(screen.getAllByText("Aurora Pines, Lumen Atlas")).toHaveLength(2);
  expect(screen.getByText("to rate")).toBeVisible();
  expect(screen.getByText("Rated 8 out of 10")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Open in Spotify/ })).toHaveAttribute(
    "href",
    "https://open.spotify.com/playlist/made",
  );
  fireEvent.click(screen.getByText("Why these tracks?"));
  expect(screen.getByText("Your evenings lean to slow jazz.")).toBeVisible();
  // The large one for the playlist, the small one for its track; the second track has none.
  await expect.poll(covers).toEqual([LARGE, SMALL]);
});

test("a playlist all rated, and made without a reason, says so and offers none", async () => {
  serve(defineFixture("playlistGet", playlist({ reasoning: null, tracks: [track("Longitude", "two", 0)] })));
  serveCovers();

  openApp(ADDRESS);

  expect(await screen.findByText("1 track · all rated")).toBeVisible();
  expect(screen.getByText("Rated 0 out of 10")).toBeInTheDocument();
  expect(screen.queryByText("Why these tracks?")).not.toBeInTheDocument();
});

test("a playlist without a cover shows plain squares, and asks for none", async () => {
  // No fixture for the covers: a call for them would fail the test.
  const bare = { ...track("Glass Meridian", "one"), provider_links: [] };
  serve(defineFixture("playlistGet", playlist({ cover_provider_id: null, tracks: [bare] })));

  openApp(ADDRESS);

  expect(await screen.findByText("Glass Meridian")).toBeVisible();
  expect(covers()).toEqual([]);
});

test("covers that do not come leave the list as it is", async () => {
  let isAsked = false;
  serve(defineFixture("playlistGet", playlist()));
  server.use(
    mock.get(`${API}/tracks/covers`, () => {
      isAsked = true;
      return HttpResponse.json(problem(503, "authentication_unavailable"), { status: 503 });
    }),
  );

  openApp(ADDRESS);

  expect(await screen.findByText("Glass Meridian")).toBeVisible();
  await expect.poll(() => isAsked).toBe(true);
  expect(covers()).toEqual([]);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("an image that cannot load gives way to its square", async () => {
  serve(defineFixture("playlistGet", playlist({ cover_provider_id: null })));
  serveCovers();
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
  serve(defineFixture("playlistGet", playlist({ url })));
  serveCovers();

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
