---
title: "A session in the browser"
---

**In one sentence:** the app keeps two tokens, and the tabs take turns to renew them, because the API takes a refresh token
sent twice for a theft.

The backend's side is in its own documentation (*Stateless tokens vs server sessions*). This page is the other end.

## Where the tokens live

| | Access token | Refresh token |
|---|---|---|
| Life | 15 minutes | 30 days from its last use |
| Kept in | the memory of the tab | `localStorage`: a small key-value store of the browser, on disk |
| Seen by the other tabs | no | yes, it is shared by every tab of the app |
| After a reload | gone: the app asks for another | still there: the user stays logged in |

Any JavaScript that runs in the page can read `localStorage`. This is why the
[security policy](../adr/0006-hosting-and-domains.md) refuses every script that is not ours.

## Two tabs, one token

A refresh token is used once: the API answers with the next one. Two tabs that send the same one look like a user and a
thief, and the API ends the session. So the tabs share a lock, `navigator.locks`: a mutex that the browser holds, and
releases if the tab closes.

```mermaid
sequenceDiagram
  participant A as Tab A
  participant L as Lock
  participant S as localStorage
  participant B as Tab B
  participant API as MuseFlow API

  A->>L: takes it
  B->>L: waits
  A->>S: reads R1
  A->>API: refresh (R1)
  API->>A: access token, R2
  A->>S: writes R2
  A->>L: releases it
  L->>B: your turn
  B->>S: reads R2, never R1
  B->>API: refresh (R2)
```

The whole protection is in the order: **take the lock, then read**. A tab that read before waiting would send R1.

One action does not wait for the lock: a logout, which must be immediate. A renewal still running checks that its token is
still there before it writes the next one, so it cannot bring the session back.

## When it goes wrong

| What happens | What the app does |
|---|---|
| The network is down | keeps the session, and says it cannot reach MuseFlow |
| The API refuses the refresh token, or says the session has ended | forgets the tokens, shows the login with the reason in every tab (the reason goes through `museflow.loggedOutBecause`), then comes back to the screen |
| The user logs out in another tab | this tab goes to the login too: the browser tells it that `localStorage` changed |
| The user logs out and the API does not hear it | the device forgets the tokens after 5 s at most; on the server, the session may live until it expires: an accepted risk |
| The connection is cut between the API's answer and its arrival | the new token is lost and the user logs in again: an accepted risk ([ADR 0007](../adr/0007-authentication-tokens.md)) |

## See it yourself

With the app open and logged in, press F12, then:

- **Application** (Storage in Firefox), then *Local storage*: `museflow.refreshToken` changes at each reload.
- **Network**: reload the page, and `refresh` goes before `me`.

## Where it is in the code

| What | File |
|---|---|
| The tokens and the lock | `src/api/session.ts` |
| The token on each call, the second try | `src/api/http.ts` |
| Who may open which screen | `src/features/auth/guards.ts` |
| What happens when a session opens or ends | `src/features/auth/SessionWatcher.tsx` |
| The two tabs, tested | `tests/e2e/auth.test.ts` |
