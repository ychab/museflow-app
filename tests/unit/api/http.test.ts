import { http as mock, HttpResponse } from "msw";
import { expect, test } from "vitest";

import { playlistDelete, playlistGet, userLogin } from "../../../src/api/generated/museflow.ts";
import { ProblemCode } from "../../../src/api/generated/museflow.schemas.ts";
import { ApiError } from "../../../src/api/request.ts";
import { defineFixture, respond } from "./generated/index.fixtures.ts";
import { serve, server } from "./server.ts";

test("a success gives its body", async () => {
  serve(defineFixture("playlistGet", { title: "Night drive" }));

  const playlist = await playlistGet("a-playlist");

  expect(playlist.title).toBe("Night drive");
});

test("a success without a body gives nothing", async () => {
  serve(defineFixture("playlistDelete", respond(204)));

  await expect(playlistDelete("a-playlist")).resolves.toBeUndefined();
});

test("a refusal throws its code, its status and its headers", async () => {
  serve(
    defineFixture(
      "userLogin",
      respond(
        429,
        {
          title: "Too Many Requests",
          status: 429,
          detail: "Too many attempts",
          instance: "/api/v1/users/login",
          code: ProblemCode.too_many_attempts,
        },
        { "Retry-After": "60" },
      ),
    ),
  );

  const error = await userLogin({ username: "ada@example.com", password: "a-password" }).catch((e: unknown) => e);

  if (!(error instanceof ApiError)) throw error;
  expect(error.status).toBe(429);
  expect(error.code).toBe("too_many_attempts");
  expect(error.headers.get("Retry-After")).toBe("60");
});

test("an error page that is not the API's has a status and no code", async () => {
  server.use(
    mock.get("http://api.test/api/v1/playlists/:id", () => HttpResponse.html("<h1>Bad gateway</h1>", { status: 502 })),
  );

  await expect(playlistGet("a-playlist")).rejects.toMatchObject({ status: 502, code: null });
});

test("an error with no content type has a status and no code", async () => {
  server.use(mock.get("http://api.test/api/v1/playlists/:id", () => new HttpResponse(null, { status: 504 })));

  await expect(playlistGet("a-playlist")).rejects.toMatchObject({ status: 504, code: null });
});
