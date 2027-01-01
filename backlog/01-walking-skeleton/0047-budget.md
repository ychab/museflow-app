---
id: "0047"
title: "The AI budget in sight"
epic: 01-walking-skeleton
status: review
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

## Notes
- The stack gives every account $2 a week by default, so each logged-in screen shows the budget.
- No job runs in the app yet, so step 4 has nothing to hook to: it moved to 0051. Until then, the budget is read again when
  the window gets the focus back and each time a screen opens.
- The back link of `/budget` says "Account" (ADR 0015, "names where it goes"), where the wireframe says "Back".
- The wireframe's "a share each week" and "wait for Monday" are reworded: a budget may be by the day.
- The shared state is `PaidButton`, in `ui/PendingButton.tsx`: no screen has a paid action yet, and a file the app does not
  reach fails `pnpm check`.

## How to test by hand

`pnpm qa`, then `http://127.0.0.1:3000`, `ada@example.com` / `fictional-password`. No email is needed; logs: `pnpm qa:logs`.

1. Log in, then narrow the window to a phone (F12, device toolbar): a pill "AI 0%" at the top right, beside "Discover".
2. Open it: "Your AI budget", one gauge for the week and the day and hour it starts again; Account is marked.
3. Follow "Account": the Account, the pill beside its title.
4. Widen the window: no pill, a card "AI budget: 0%" with its renewal day under the four entries. It opens the same screen.
5. Log out, then log in as `grace@example.com`, same password: 100%, an orange gauge; its screen says "Your budget is used up."
6. Two periods: `docker exec museflow-e2e-app-1 museflow llm budget set --email grace@example.com --period day --amount 1`,
   then reload the budget: two gauges, the card still showing the week, the one used up.

The disabled paid button cannot be tried yet: the first one comes with 0052.

## Review
Base `origin/wave/1`, one round. No finding needs a decision. The gates are green after the fixes.

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| test | changes needed | 1 blocker, 4 warnings, 4 info | 9 |
| architecture | changes needed | 2 warnings, 4 info | 6 |
| UX | changes needed | 3 warnings, 5 info | 6, and 1 accepted in a comment |
| docs | changes needed | 1 warning, 4 info | 5 |
| security | pass | none | |

- **Blocker:** the test of a budget that cannot be read asserted before the failure had arrived. It now waits for it.
- **Code:** "used up" is said once, in `data/`. The "cannot load" block is `ui/LoadError`. A later reading that fails
  leaves the gauges. The meter has its own name and the raw share. The time is placed by each language.
- **Notes for 0052 and 0054:** a route cannot read `data/`, so they now say how `renewsAt` reaches the paid button.
  `PaidButton` moves to its own file with its first user, in 0052.
- **Outside this ticket:** the Account loses the email it has read when a later reading fails: 0065.

### Rejected or left
- **The pill on a screen that did not load** (architecture and UX, info): accepted, said in `ui/Heading.tsx`. A phone has
  no budget on that screen, where ADR 0015 puts it in sight on every logged-in one.
- **The card names only a weekday** (UX, info): left as the wireframe and ADR 0015 ("the renewal day") have it. With a
  daily cap, west of UTC, "Renews on Friday" said on a Friday may read as next week. The stack's default is weekly, and the
  budget's screen gives the date and the time. Saying "today" there is a choice of the owner's, if wanted.
- **The faint track of the gauge** (UX, info): the figure beside it carries the value, and no information is lost. The
  reviewer's 3:1 applies to a graphic needed to understand.
