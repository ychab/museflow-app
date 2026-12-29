---
id: "0039"
title: "A screen that was never loaded, opened offline"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0020"]
decisions: []
---

## Context
The code of a screen is downloaded the first time it opens. Offline, that download fails and the router reloads the page: the
browser's own error page replaces the app, the banner of ticket 0020 with it. The router reloads only once per tab for the
same file: the next failure is thrown as an error, which the app has to show too. Seen from `/login`, cut the network, then
"Create an account". ADR 0015: a screen that cannot load says so in the place of the content, with "Try again".

## Plan
1. Keep the app on screen when the code of a screen cannot be downloaded, and show the error there, with "Try again".
2. Show in the diagram of `docs/concepts/single-page-app.md` that a screen's code is downloaded the first time it opens.

## Done when
- An e2e test cuts the network, opens a screen not loaded yet, reads the error in the app, restores the network, tries again
  and sees the screen.

### How to test by hand
The dev server behind `pnpm qa` does not behave as the built app here: use the build. No account, backend nor email is
needed.

1. Stop `pnpm qa` if it runs (Ctrl+C), then `pnpm build && pnpm preview`, and open `http://127.0.0.1:3000/login`.
2. F12, Network, "Offline": the banner says you are offline.
3. Click "Create an account": the app stays, with "This screen did not load" and "Try again".
4. Click "Try again": nothing changes, as there is still no network.
5. Choose "No throttling" again, then "Try again": the registration screen opens.
6. At the end, stop the preview with Ctrl+C.
