---
id: "0047"
title: "The AI budget in sight"
epic: 01-walking-skeleton
status: in_progress
owner_only: false
depends_on: ["0046"]
decisions: []
---

## Context
The budget of the AI is on every logged-in screen and opens `/budget` (ADR 0015). `GET /llm-budgets` gives, for each capped period,
the share used and when it starts again; no period when nothing is capped.

Wireframes: [`V1-Budget`](wireframes/V1-Budget.dc.html); the pill at the top right of the phone's screens, the card of the left
column in [`V1-DepartBureau`](wireframes/V1-DepartBureau.dc.html).

## Plan
1. The pill on the phone, the card in the column on the desktop, both a link to `/budget`. With a day and a week capped, they show
   the one most used; with none, they do not show.
2. `/budget`, with one gauge per capped period and the day it starts again, in the user's time zone.
3. The shared state "budget used up", for the paid buttons of the next tickets: in sight, disabled, the reason and the renewal day
   under them.
4. The budget is read again when a job ends. It never shows the cost of one job.

`/budget` is below the Account (ADR 0015), which stays marked in the menu. `ui/AppFrame.tsx` only does so by itself for an
address that starts with the entry's: the same goes for `/import`, `/playlists/…` (Discover) and `/profiles` (Profile).

## Done when
- An e2e test sees the pill, opens `/budget` and comes back.
- Unit tests: two periods, no period, a budget used up, a budget that cannot be read (the rest of the screen still works).
- The gauge says its value to a screen reader, and its colour is never alone to say it.
