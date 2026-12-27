import type { TokenRefreshRequest, TokenResponse } from "./generated/museflow.schemas.ts";
import { ApiError, request } from "./request.ts";

/**
 * The tokens of the logged-in user (ADR 0007): the refresh token in `localStorage`, shared by every tab, the access token
 * in the memory of each one.
 *
 * The API takes a refresh token sent twice for a stolen copy, and ends the session. Hence the one rule of this file: the
 * stored token is read and replaced under a lock that every tab shares. Only a logout does without it: it must not wait
 * for a renewal, which checks that its token is still there before it writes anything.
 *
 * Accepted risk: a refresh cut after the API answered loses the new token. The next one sends the former token, and the
 * user logs in again.
 */

const REFRESH_TOKEN = "museflow.refreshToken";
const LOCK = "museflow.session";
/** Tells the other tabs why the token left: the browser only tells them that it did. */
const LOGGED_OUT_BECAUSE = "museflow.loggedOutBecause";
/** Renewed a little early: a token must not expire on its way to the API. */
const MARGIN_MS = 30_000;
/** A refresh that never ends would hold the lock, and every tab with it. */
const TIMEOUT_MS = 15_000;

export type SessionState =
  | "open"
  /** Nobody logged in since the page was loaded. */
  | "none"
  /** The user logged out, here or in another tab. */
  | "closed"
  /** The API refused the session: it expired, or was ended from elsewhere. */
  | "ended";

let access: { token: string; expiresAt: number } | null = null;
let whyLoggedOut: Exclude<SessionState, "open"> = "none";
const listeners = new Set<() => void>();

export function sessionState(): SessionState {
  return localStorage.getItem(REFRESH_TOKEN) === null ? whyLoggedOut : "open";
}

/** Calls back when a session opens or ends, in this tab or in another. Gives the function that stops it. */
export function onSessionChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/**
 * Gives a valid access token, renewed first if needed, or null when nobody is logged in.
 *
 * @param refused A token the API just refused, whatever its expiry says.
 */
export async function getAccessToken(refused?: string): Promise<string | null> {
  return (
    usable(refused) ??
    navigator.locks.request(LOCK, async () => {
      // Another call of this tab may have renewed it during the wait.
      const renewed = usable(refused);
      if (renewed !== null) return renewed;

      // Read now, not before the wait: another tab may have replaced it.
      const refreshToken = localStorage.getItem(REFRESH_TOKEN);
      if (refreshToken === null) return null;

      try {
        const tokens = await request<TokenResponse>("/api/v1/users/token/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken } satisfies TokenRefreshRequest),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (localStorage.getItem(REFRESH_TOKEN) !== refreshToken) return null;
        store(tokens);
        return tokens.access_token;
      } catch (error) {
        // Anything else (no network, a restart of the API) says nothing of the session: it is kept.
        if (!(error instanceof ApiError && (error.status === 401 || error.status === 422))) throw error;
        if (localStorage.getItem(REFRESH_TOKEN) === refreshToken) drop("ended");
        return null;
      }
    })
  );
}

/** Logs in with the tokens the API gave, in place of the session in progress if there is one. */
export async function openSession(tokens: TokenResponse): Promise<void> {
  await navigator.locks.request(LOCK, () => {
    // Removed first, so that the other tabs see one session end before another opens, not a mere renewal. No older
    // reason must be read for it.
    localStorage.setItem(LOGGED_OUT_BECAUSE, "closed");
    localStorage.removeItem(REFRESH_TOKEN);
    store(tokens);
    notify();
  });
}

/** Forgets the session on this device. The API is told apart, by a logout. */
export function closeSession(): void {
  drop("closed");
  // A renewal of another tab may have checked the token just before it left, and written after: removed once it is done.
  void navigator.locks.request(LOCK, () => localStorage.removeItem(REFRESH_TOKEN));
}

/** Forgets the session the API said is over, unless another one replaced it since. */
export async function endSession(token: string): Promise<void> {
  await navigator.locks.request(LOCK, () => {
    if (access?.token === token) drop("ended");
  });
}

function usable(refused?: string): string | null {
  if (access === null || access.token === refused || Date.now() >= access.expiresAt - MARGIN_MS) return null;
  return access.token;
}

function store(tokens: TokenResponse) {
  access = { token: tokens.access_token, expiresAt: Date.now() + tokens.expires_in * 1000 };
  localStorage.setItem(REFRESH_TOKEN, tokens.refresh_token);
}

function drop(why: "closed" | "ended") {
  access = null;
  whyLoggedOut = why;
  // Written first: the other tabs read it when they learn that the token left.
  localStorage.setItem(LOGGED_OUT_BECAUSE, why);
  localStorage.removeItem(REFRESH_TOKEN);
  notify();
}

function notify() {
  for (const listener of listeners) listener();
}

// The browser tells a tab what the others did to the storage, never what it did itself.
addEventListener("storage", ({ key, oldValue, newValue }) => {
  // A null key: the whole storage was emptied.
  if (key !== REFRESH_TOKEN && key !== null) return;
  // A renewal by another tab: this one still holds a valid access token.
  if (oldValue !== null && newValue !== null) return;

  if (newValue === null) {
    access = null;
    // Nothing to read once the whole storage is emptied: a logout.
    whyLoggedOut = localStorage.getItem(LOGGED_OUT_BECAUSE) === "ended" ? "ended" : "closed";
  }
  notify();
});
