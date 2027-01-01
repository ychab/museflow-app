---
id: "0048"
title: "Connect Spotify"
epic: 01-walking-skeleton
status: in_progress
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
