---
id: "0048"
title: "Connect Spotify"
epic: 01-walking-skeleton
status: review
owner_only: false
depends_on: ["0046"]
decisions: []
---

## Context
Nothing works without Spotify, so the connection is forced right after the registration (ticket 0003). `GET /users/me` lists the
connected providers. `POST /spotify/connect` gives the address to open, Spotify sends the browser back to `/spotify/callback`, and
`POST /spotify/connect/complete` ends it with the `code` and the `state`.

Wireframes: [`V1-Spotify`](wireframes/V1-Spotify.dc.html), [`V1-SpotifyRefus`](wireframes/V1-SpotifyRefus.dc.html).

## Plan
1. `/connect`, and a guard: a logged-in user without Spotify lands there from any logged-in screen, except `/privacy`. Logging out
   stays possible.
2. `/spotify/callback` sends the `code` and the `state` once, takes them out of the address at once, then opens Discover. They are
   secrets: never logged, never shown.
3. Refused, expired or already used: back to `/connect` with the block that says so, and "Try again".
4. The address given by the API is opened only if it is `https`, or the local stack's.
5. A user already connected may open `/connect` to connect again: a connection revoked on Spotify's side still shows as connected
   (`backlog/backend-requests.md`, entry 5).
6. The accounts of the e2e tests and of `pnpm qa:data` exist in both states, connected or not.

## Done when
- An e2e test registers, connects through the stack's fake Spotify, and lands on Discover.
- Refusing at Spotify leads back to `/connect`, which says what happened and lets the user try again.
- After a reload of `/spotify/callback`, the user is not stuck.

## Review
Against `origin/wave/1`, each reviewer once. No BLOCKER. After the fixes, `pnpm check`, `pnpm test` and `pnpm build` are
green.

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| security | pass | none | |
| test | changes needed | 7 WARNING, 2 INFO | 9 |
| architecture | changes needed | 2 WARNING, 4 INFO | 6 |
| ux | changes needed | 1 WARNING, 6 INFO | 4 |
| docs | changes needed | 2 WARNING, 4 INFO | 6 |

The main fixes:
- `/connect?failed=1` showed a failed connection that never happened.
- A failed download of the callback's screen would have lost Spotify's answer.
- A session ending during the callback was reported, after the login, as a fault of ours.
- The old failure stayed on `/connect` during the next try.
- The callback's title now says "Connecting Spotify", and the Spanish refusal no longer blames the user.
- Tests: "connected" is now proved on the Account, a used code is replayed for real, and a screen left during its
  accessibility check is checked again.
- The demo's prerequisites in `docs/product/try-it.md` name the Spotify redirect address.

### Rejected findings
- **ux, INFO: the callback's error block is under the title, not above the button** (ADR 0015). The accepted wireframe
  `V1-SpotifyRefus`, which this ticket names, draws it there. An error of the button itself shows above the button.
- **ux, INFO: no time limit on the call that ends the connection.** No call of the app has one, ADR 0015 asks for none,
  and a reload gets out (tested).
- **ux, INFO: no way back for a connected user on `/connect`.** No screen leads there yet: only the address does. The
  ticket that sends a user there again (Spotify revoked) has to say where its way back goes.

### For the owner (UX rules)
The first and the third rejected findings are about your rules (ADR 0015). Nothing is blocked: say so if you want
either one otherwise.
