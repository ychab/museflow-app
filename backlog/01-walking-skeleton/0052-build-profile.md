---
id: "0052"
title: "Build the taste profile"
epic: 01-walking-skeleton
status: in_progress
owner_only: false
depends_on: ["0047", "0051"]
decisions: []
---

## Context
The dearest action of the app: an AI reads the history, era by era. `POST /taste-profiles` takes a title and answers with a job.

Wireframes: [`V1-ConstruireProfil`](wireframes/V1-ConstruireProfil.dc.html),
[`V1-AccueilProfil`](wireframes/V1-AccueilProfil.dc.html), [`V1-AccueilProfilPret`](wireframes/V1-AccueilProfilPret.dc.html),
[`V1-ProfilEnCours`](wireframes/V1-ProfilEnCours.dc.html).

## Plan
1. `/profile/build`: the title, filled in with "My profile", and the button that says it uses a larger share of the AI budget.
2. The job on Discover and on the Profile entry, with the component of 0051 ("Era 3 of 8").
3. Ready: Discover says so, with the button that creates the first playlist (0054) and the one that reads the profile (0053).
4. Budget used up, before or during: the button of 0047; a paused build says when it can go on, and going on sends the same title
   again.
5. The other refusals: no history yet, a build already running, a title already taken.

The button is `PaidButton` (`ui/PendingButton.tsx`, 0047). Its `renewsAt` is the `resets_at` of `mostUsed` (`useBudget`)
when that budget is used up (`isUsedUp`). A feature never imports another, and a route never reads `data/`:
add to `features/budget/` a component that hands `renewsAt` to what it wraps, and let the route place it.
As its first user, move `PaidButton` to `ui/PaidButton.tsx`.

## Done when
- An e2e test builds a profile on the stack's fake AI and sees it ready.
- Unit tests: the refusals of step 5, a paused build, a budget used up.
- The title typed by the user is shown as text only.
