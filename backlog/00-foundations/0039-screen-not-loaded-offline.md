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

## Review
Base `origin/wave/0`. No decision of the owner is pending.

| Reviewer | Verdict | Findings (blocker, warning, info) | Fixed |
|---|---|---|---|
| Security | pass | 0, 0, 0 | |
| Architecture, first | changes needed | 0, 3, 1 | 4, one of them undone after the second pass |
| Architecture, second | changes needed | 0, 2, 1 | 2 |
| Tests | changes needed | 0, 1, 1 | 2 |
| UX | changes needed | 0, 2, 3 | 3 |
| Docs | pass | 0, 0, 4 | 4 |

Fixed:
- A screen given up offline kept its old error at the next visit: the router now downloads it again.
- Any error of a screen, a bug included, blamed the connection: only a failed download does now.
- "Try again" on the page of the email's link lost the link's secret: that screen is downloaded with the app.
- The router reloaded by itself, or not, according to what the browser says of the network: it never does, so the app
  stays on screen with a network and no host too.
- The e2e test now fails if "Try again" reloads offline, and reads the advice. The docs and a French apostrophe follow.

For the owner to see (how errors show is his):
- After a new version, a tab left open shows "This screen did not load" and "Check your connection, then try again", and
  "Try again" opens the screen. Before this ticket, the page reloaded by itself. ADR 0015 asks for the error in the app.
- With a network but the host out of reach, "Try again" shows the browser's error page.
- A bug in a screen already open shows the title "This screen did not load", then "Something went wrong on our side".

Rejected findings:
- Keep the router's automatic reload while the browser reports a network (architecture, first): done, then undone. A
  network without a host then shows the browser's error page, against ADR 0015 (architecture, second).
- A title that fits a bug too (architecture, second, info): a new text for a case that is a bug of ours; the text under
  the title says what happened.
- Announce that "Try again" did nothing offline (UX, info): the banner and the text already say why.
- A back link on the error screen (UX, info): ADR 0015 keeps the navigation on screen, which comes with the five
  entries; until then, the browser's back button leads to the previous screen.
