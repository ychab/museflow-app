import { fireEvent, screen } from "@testing-library/react";
import { HttpResponse, http as mock } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import { openSession } from "../../src/api/session.ts";
import { createQueryClient } from "../../src/queryClient.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";
import { deferred } from "./deferred.ts";

const TRACKS = "http://api.test/api/v1/tracks";

const FIRST_DAY = "Let's start with your listening";

beforeEach(async () => {
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
});

test("a user whose history is imported no longer sees the first steps", async () => {
  const asked: string[] = [];
  server.use(
    mock.get(TRACKS, ({ request }) => {
      asked.push(new URL(request.url).search);
      // Only what the screen reads: whether there is a track.
      return HttpResponse.json({ items: [{ name: "A fictional track" }], next_cursor: null });
    }),
  );

  openApp("/");

  expect(await screen.findByRole("heading", { name: "Your history is imported" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: FIRST_DAY })).not.toBeInTheDocument();
  // Only the imported history counts: the API also keeps tracks from elsewhere.
  expect(asked).toEqual(["?provider=spotify&source=history&limit=1"]);
});

test("while the history is read, Discover says it is loading, and shows neither of its two screens", async () => {
  const answer = deferred();
  server.use(
    mock.get(TRACKS, async () => {
      await answer.promise;
      return HttpResponse.json({ items: [], next_cursor: null });
    }),
  );

  openApp("/");

  expect(await screen.findByRole("status", { name: "Loading" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: FIRST_DAY })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Your history is imported" })).not.toBeInTheDocument();
  answer.resolve();
  expect(await screen.findByRole("heading", { name: FIRST_DAY })).toBeVisible();
});

test("a history that cannot be read is said in place of the steps, and can be asked again", async () => {
  serve(defineFixture("trackSearch", respond(403, problem(403, "account_inactive"))));
  openApp("/");
  expect(await screen.findByRole("alert")).toHaveTextContent("This account is disabled. Please contact the team.");
  expect(screen.queryByRole("heading", { name: FIRST_DAY })).not.toBeInTheDocument();
  server.resetHandlers();

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByRole("heading", { name: FIRST_DAY })).toBeVisible();
});

test("a later reading that fails leaves the steps already there", async () => {
  const queryClient = createQueryClient();
  openApp("/", queryClient);
  await screen.findByRole("heading", { name: FIRST_DAY });

  serve(defineFixture("trackSearch", respond(403, problem(403, "account_inactive"))));
  // As when the window gets the focus back.
  fireEvent(window, new Event("visibilitychange"));
  await vi.waitFor(() => expect(queryClient.getQueryState(["history"])?.status).toBe("error"));

  expect(screen.getByRole("heading", { name: FIRST_DAY })).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
