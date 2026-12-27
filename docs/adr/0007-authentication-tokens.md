---
title: "0007. One authentication for every client; the web stays logged in"
---

- **Status:** Accepted
- **Date:** 2026-12-04
- **Decided by:** owner

## Context
The API authenticates with a 15-minute access token (a JWT, sent as `Authorization: Bearer`) and a refresh token that
rotates at each use and names a session lasting 30 days from its last use. Replaying a refresh token already used ends
the session: two refreshes at once count as a stolen copy. The email is proven by a link: a registration creates the
account only when the link is opened, and a forgotten password and an email change go through a link too (backend
`docs/technical/api-authentication.md`, #391 to #393). A mobile app will use the same API later; the server should not
carry one authentication per client.

## Decision
**Tokens**
- **One mechanism for every client**: the tokens travel in the JSON bodies and the `Authorization` header, as the API
  does today. The web keeps them in browser storage; the mobile apps will keep them in the device's secure storage
  (Keychain, Keystore).
- **The web user stays logged in** across tabs and browser restarts: the refresh token is kept in `localStorage`, the
  access token in memory.
- **One refresh at a time, across tabs**: a refresh holds a lock shared by every tab of the app, and reads the refresh
  token once it holds it. Only the latest refresh token is kept. Each tab refreshes for its own access token, in turn
  (amended by the owner on 2026-12-27, ticket 0009: sharing the access token between tabs was one more mechanism, for no
  more safety).
- A `401` "Session has ended" or a refused refresh logs the user out cleanly, back to the login screen.
- A refresh token in an **httpOnly cookie** (out of reach of JavaScript) stays a possible later hardening for the web
  only: the server would carry the same token another way, not a second authentication.

**Email links**
- The app serves the pages the links open: `/register/confirm` (choose the password, the account is created and
  logged in), `/password/reset/confirm` (choose a new password, every other session ends, logged in),
  `/email/confirm` (no login needed, the link may open on another device).
- The secret travels in the URL fragment (`#token=…`), which no server receives. The page reads it, removes it from
  the address bar and the history at once, and never logs nor stores it.
- The requests that send an email (registration, reset, email change) answer the same whatever the address: the app
  says "check your mailbox" in every case, and never hints whether an account exists.

## Alternatives
- **`sessionStorage`, logged in per tab**: the smallest theft window and no cross-tab race, but a new tab asks for the
  password again: rejected as poor user experience.
- **A "remember me" box**: both behaviours, both complexities, and the unchecked case keeps the per-tab login problem.

## Consequences
- An XSS could read a 30-day refresh token: the CSP (ADR 0006), the untrusted-text rules of `AGENTS.md`, the backend's
  replay detection and "a new password ends the other sessions" are the defences.
- A refresh cut after the API answered (the tab closed, the network lost) loses the new token: the next refresh sends the
  former one, which ends the session, and the user logs in again. Accepted: the backend turned down a grace period.
- The cross-tab refresh lock is tested end to end with two tabs; the email links are tested end to end through
  Mailpit (ADR 0005).
