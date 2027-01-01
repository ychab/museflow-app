---
id: "0052"
title: "Build the taste profile"
epic: 01-walking-skeleton
status: review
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

## Review
Base `origin/wave/1`. Five reviewers, then a second pass of the architecture and UX reviewers on the fixes. The fixes of
that second pass were checked by the gates and tests only.

| Reviewer | Verdict | Findings | Fixed or recorded |
|---|---|---|---|
| security | pass | none | |
| architecture | changes needed | 1 blocker, 4 warnings, 2 info | 6; 1 info rejected |
| test | changes needed | 12 warnings, 6 info | all |
| UX | changes needed | 4 warnings, 6 info | 8; 2 info rejected |
| docs | changes needed | 3 warnings, 3 info | all |
| architecture, second | changes needed | 1 blocker, 2 warnings, 3 info | 2; 1 warning and 3 info rejected |
| UX, second | changes needed | 1 warning, 6 info | 5; 2 info rejected |

The blockers: a build under way was shown as paused, with a paid button, when the jobs could not be read; and, brought by
the first fixes, a build paused by the budget was said to be able to go on while the budget was not read.

### Rejected findings
- **`ui/RetryDate.tsx` lists the keys of two features** (architecture): two typed keys are simpler than a sentence worded
  by each caller.
- **"Build my profile" on Profile does not mention the budget** (UX, both passes): the link only opens the form, whose
  button says it before anything is spent (ADR 0015 asks it of the button of a paid action).
- **"Create my first playlist" opens "This page does not exist"** (UX): the screen is 0054, in the same wave.
- **Two hooks decide when the state is known** (architecture, second; warning): both wait for the history and the
  profiles, so the failed history the finding gives does not make them differ. Discover alone goes on without the jobs,
  the rule 0051 set for a user with a history (`useFirstSteps`); Profile asks to try again.
- **"Build my profile" may show for an instant when a first build ends** (architecture, second): not seen, and the next
  reading replaces it.
- **`job_already_active` is renamed to another code of the API** (architecture, second): the import does its own for this
  code too, and a text fit for any job would say less.
- **The bar of a build takes its name from a text of Discover** (architecture, second): it is the name of that step.
- **The back link of `/profile/build` says "Discover" while Profile is selected** (UX, second): the wireframe draws it.
- **The grey block of the portrait is shorter than a long summary** (UX, second): its length is not known; the comment no
  longer claims that nothing moves.

### For the owner
- A second profile whose build fails hides the ready one on Discover and Profile: not settled, 0069.
