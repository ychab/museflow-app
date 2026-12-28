import { http as mock, HttpResponse } from "msw";
import { beforeEach, expect, test, vi } from "vitest";

import { userMeGet } from "../../../src/api/generated/museflow.ts";
import type { TokenResponse } from "../../../src/api/generated/museflow.schemas.ts";
import { closeSession, getAccessToken, onSessionChange, openSession, sessionState } from "../../../src/api/session.ts";
import { deferred } from "../deferred.ts";
import { problem } from "./problem.ts";
import { server } from "./server.ts";

const REFRESH = "http://api.test/api/v1/users/token/refresh";
const ME = "http://api.test/api/v1/users/me";
const STORED = "museflow.refreshToken";

/** What a login or a renewal gives. `expiresIn` is in seconds: with 0, the access token has already expired. */
const tokens = (version: number, expiresIn = 900): TokenResponse => ({
  access_token: `access-${version}`,
  refresh_token: `refresh-${version}`,
  expires_in: expiresIn,
});

/** Another tab writes in the storage: this one is told by the browser. */
function anotherTabStores(newValue: string | null, key: string | null = STORED) {
  const oldValue = localStorage.getItem(STORED);
  if (newValue === null) localStorage.removeItem(STORED);
  else localStorage.setItem(STORED, newValue);
  dispatchEvent(new StorageEvent("storage", { key, oldValue, newValue }));
}

beforeEach(closeSession);

test("calls made at once with an expired token renew it once", async () => {
  await openSession(tokens(1, 0));
  const sent: unknown[] = [];
  server.use(
    mock.post(REFRESH, async ({ request }) => {
      sent.push(await request.json());
      return HttpResponse.json(tokens(2));
    }),
  );

  const given = await Promise.all([getAccessToken(), getAccessToken(), getAccessToken()]);

  expect(given).toEqual(["access-2", "access-2", "access-2"]);
  expect(sent).toEqual([{ refresh_token: "refresh-1" }]);
  expect(localStorage.getItem(STORED)).toBe("refresh-2");
});

test("a token about to expire is renewed before a call is refused", async () => {
  await openSession(tokens(1, 20));
  server.use(mock.post(REFRESH, () => HttpResponse.json(tokens(2))));

  await expect(getAccessToken()).resolves.toBe("access-2");
});

test("a renewal sends the token another tab just stored, not the one known before the wait", async () => {
  await openSession(tokens(1, 0));
  const sent: unknown[] = [];
  server.use(
    mock.post(REFRESH, async ({ request }) => {
      sent.push(await request.json());
      return HttpResponse.json(tokens(3));
    }),
  );

  await navigator.locks.request("museflow.session", async () => {
    void getAccessToken();
    // Lets the renewal reach the lock, where it waits, before the other tab writes.
    await Promise.resolve();
    anotherTabStores("refresh-2");
  });
  await getAccessToken();

  expect(sent).toEqual([{ refresh_token: "refresh-2" }]);
});

test("a renewal the network cut keeps the session", async () => {
  await openSession(tokens(1, 0));
  server.use(mock.post(REFRESH, () => HttpResponse.error()));

  await expect(getAccessToken()).rejects.toThrow(TypeError);

  expect(sessionState()).toBe("open");
});

test("a renewal the API cannot answer keeps the session", async () => {
  await openSession(tokens(1, 0));
  server.use(mock.post(REFRESH, () => new HttpResponse(null, { status: 502 })));

  await expect(getAccessToken()).rejects.toMatchObject({ status: 502 });

  expect(sessionState()).toBe("open");
});

test.each([401, 422])("a renewal refused with a %i ends the session", async (status) => {
  await openSession(tokens(1, 0));
  server.use(mock.post(REFRESH, () => HttpResponse.json(problem(status, "refresh_token_invalid"), { status })));

  await expect(getAccessToken()).resolves.toBeNull();

  expect(sessionState()).toBe("ended");
  expect(localStorage.getItem(STORED)).toBeNull();
});

test.each(["access_token_expired", "access_token_invalid"] as const)(
  "a call refused with %s is sent again with a new token",
  async (code) => {
    await openSession(tokens(1));
    server.use(
      mock.post(REFRESH, () => HttpResponse.json(tokens(2))),
      mock.get(ME, ({ request }) =>
        request.headers.get("Authorization") === "Bearer access-2"
          ? HttpResponse.json({ email: "ada@example.com" })
          : HttpResponse.json(problem(401, code), { status: 401 }),
      ),
    );

    await expect(userMeGet()).resolves.toMatchObject({ email: "ada@example.com" });
  },
);

test("a call refused twice for its token fails, without a third try", async () => {
  await openSession(tokens(1));
  let calls = 0;
  server.use(
    mock.post(REFRESH, () => HttpResponse.json(tokens(2))),
    mock.get(ME, () => {
      calls += 1;
      return HttpResponse.json(problem(401, "access_token_invalid"), { status: 401 });
    }),
  );

  await expect(userMeGet()).rejects.toMatchObject({ status: 401 });

  expect(calls).toBe(2);
});

test("a call refused for its token fails when the session cannot be renewed", async () => {
  await openSession(tokens(1));
  server.use(
    mock.post(REFRESH, () => HttpResponse.json(problem(401, "refresh_token_invalid"), { status: 401 })),
    mock.get(ME, () => HttpResponse.json(problem(401, "access_token_expired"), { status: 401 })),
  );

  await expect(userMeGet()).rejects.toMatchObject({ code: "access_token_expired" });

  expect(sessionState()).toBe("ended");
});

test("a call that says the session has ended ends it here", async () => {
  await openSession(tokens(1));
  server.use(mock.get(ME, () => HttpResponse.json(problem(401, "user_session_ended"), { status: 401 })));

  await expect(userMeGet()).rejects.toMatchObject({ code: "user_session_ended" });

  expect(sessionState()).toBe("ended");
});

test("a late answer about the former session does not end the new one", async () => {
  await openSession(tokens(1));
  server.use(
    mock.get(ME, async () => {
      await openSession(tokens(2));
      return HttpResponse.json(problem(401, "user_session_ended"), { status: 401 });
    }),
  );

  await expect(userMeGet()).rejects.toMatchObject({ code: "user_session_ended" });

  expect(sessionState()).toBe("open");
});

test("a call that gets no answer fails as such", async () => {
  await openSession(tokens(1));
  server.use(mock.get(ME, () => HttpResponse.error()));

  await expect(userMeGet()).rejects.toThrow(TypeError);
});

test("a session the API ends tells the other tabs why", async () => {
  await openSession(tokens(1));
  server.use(mock.get(ME, () => HttpResponse.json(problem(401, "user_session_ended"), { status: 401 })));

  await expect(userMeGet()).rejects.toMatchObject({ code: "user_session_ended" });

  expect(localStorage.getItem("museflow.loggedOutBecause")).toBe("ended");
});

test("a session that replaces another does not leave the reason of an older one", async () => {
  localStorage.setItem("museflow.loggedOutBecause", "ended");

  await openSession(tokens(1));

  expect(localStorage.getItem("museflow.loggedOutBecause")).toBe("closed");
});

test("a token another tab writes as this one logs out does not stay", async () => {
  await openSession(tokens(1));
  const renewal = deferred();
  // The other tab holds the lock: it has checked its token, and has yet to write the new one.
  const held = navigator.locks.request("museflow.session", () => renewal.promise);

  closeSession();
  localStorage.setItem(STORED, "refresh-2");
  renewal.resolve();
  await held;

  await vi.waitFor(() => expect(localStorage.getItem(STORED)).toBeNull());
});

test.each([
  { answer: "new tokens", reply: () => HttpResponse.json(tokens(2)) },
  { answer: "a refusal", reply: () => HttpResponse.json(problem(401, "refresh_token_invalid"), { status: 401 }) },
])("$answer arriving after a logout change nothing", async ({ reply }) => {
  await openSession(tokens(1, 0));
  const answer = deferred();
  let asked = false;
  server.use(
    mock.post(REFRESH, async () => {
      asked = true;
      await answer.promise;
      return reply();
    }),
  );
  const renewal = getAccessToken();
  await vi.waitFor(() => expect(asked).toBe(true));

  closeSession();
  // Forgotten at once, without waiting for the renewal.
  expect(localStorage.getItem(STORED)).toBeNull();
  answer.resolve();

  await expect(renewal).resolves.toBeNull();
  expect(localStorage.getItem(STORED)).toBeNull();
  expect(sessionState()).toBe("closed");
});

test("a renewal by another tab changes nothing here", async () => {
  await openSession(tokens(1));
  const listener = vi.fn<() => void>();
  onSessionChange(listener);

  anotherTabStores("refresh-2");

  expect(listener).not.toHaveBeenCalled();
  await expect(getAccessToken()).resolves.toBe("access-1");
});

test("a storage emptied by the browser logs this tab out", async () => {
  await openSession(tokens(1));
  const listener = vi.fn<() => void>();
  onSessionChange(listener);

  anotherTabStores(null, null);

  expect(listener).toHaveBeenCalledOnce();
  await expect(getAccessToken()).resolves.toBeNull();
});

test("another entry of the storage is none of the session's business", async () => {
  await openSession(tokens(1));
  const listener = vi.fn<() => void>();
  onSessionChange(listener);

  dispatchEvent(new StorageEvent("storage", { key: "museflow.language", oldValue: null, newValue: "fr" }));

  expect(listener).not.toHaveBeenCalled();
});
