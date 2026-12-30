---
id: "0042"
title: "Unknown address"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0039"]
decisions: []
---

## Context
No screen is planned for an address the app does not know, such as `/nothing-here`: a mistyped or an old link. The router then shows
its own text, in English only. ADR 0015 has no line for it; the owner agreed to this one on 2026-12-30.

## Plan
1. A screen in the three languages: the title "This page does not exist", one sentence, and a link to the home page. Its
   guard already leads a logged-out user to the login.
2. It looks like the screen that cannot load (`src/ui/ScreenError.tsx`), and has the title of its tab.
3. Its line in the table of the errors of ADR 0015, with its entry in the `Amended` line (2026-12-30, by the owner, ticket
   0042), and in `docs/product/try-it.md`.

## Done when
- `/nothing-here` shows that screen, logged in or not, in the language of the app.
- Its link leads to Discover when logged in, to the login otherwise.

## Review
Base `origin/wave/0`. No blocker. No finding is about a choice of the owner.

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| ux | pass | none | - |
| architecture | pass | none | - |
| docs | changes needed | WARNING: `docs/product/index.md` did not mention the screen. INFO: `docs/concepts/single-page-app.md` did not say that the app, not the host, answers an unknown address. | 2 of 2 |
| test | pass | INFO: the logged-in test opened `/account/nothing-here`, not the ticket's address, and did not check the title. | 1 of 1 |
| security | pass | INFO: `/password/reset/confirm` and `/email/confirm` have no route yet, so their email links would land on this screen, the token left in the address bar. | 0 of 1 |

### Rejected findings
- **Security INFO:** nothing to change here. The router's own screen did the same before this ticket. Both pages are in the scope of
  epic 02-account, and ADR 0007 has them remove the token from the address bar and the history at once. No new ticket.

## How to test by hand
1. `pnpm qa`, then open `/nothing-here` on the address it prints, logged out: "This page does not exist".
2. "Go to the home page" leads to the login.
3. Log in with the account `pnpm qa` shows, open `/nothing-here` again: the link leads to Discover.
