---
id: "0049"
title: "Discover on the first day"
epic: 01-walking-skeleton
status: review
owner_only: false
depends_on: ["0048"]
decisions: []
---

## Context
A new user does not know what comes next. Discover shows the three steps to the first playlist, the first one open: get the
listening history. Spotify sends that file by email, up to 30 days after the request, so the app explains how to ask for it.

Wireframes: [`V1-AccueilDepart`](wireframes/V1-AccueilDepart.dc.html),
[`V1-DemanderHistorique`](wireframes/V1-DemanderHistorique.dc.html), and [`V1-DepartBureau`](wireframes/V1-DepartBureau.dc.html) on
the desktop.

## Plan
1. Discover reads where the user is in the journey: no history yet. A history exists when `GET /tracks` with `source=history` and
   `limit=1` gives a track; jobs alone cannot tell, as they are kept 30 days. The next tickets add their own steps to the same card.
2. `/import/request`, the four gestures to ask Spotify for the file, with the link to its page, in a new tab.
3. "I have my Spotify file" leads to `/import`, with ticket 0050.

## Done when
- An e2e test: a connected user with no history sees the three steps, then how to ask for the file.
- The steps are a list for a screen reader, which says which one is next.

## Review

Five reviewers on the diff against `origin/wave/1`. No BLOCKER, no finding that needs a decision of the owner.

| Reviewer | Verdict | Findings | Fixed |
|----------|---------|----------|-------|
| architecture | pass | 2 INFO | 2 |
| security | pass | 1 INFO | 1 |
| test | changes needed | 4 WARNING, 2 INFO | 6 |
| ux | changes needed | 2 WARNING, 3 INFO | 3, 1 moved to 0066, 1 left to check |
| docs | changes needed | 1 WARNING, 2 INFO | 3 |

- **Steps as a list:** Safari stops announcing a list without markers. Both lists now have an empty marker; `role="list"`, which
  the reviewer asked for, is refused by the linter. Not tried with VoiceOver (ticket 0035 has the screen reader trial).
- **Reading `["history"]` after an import:** the upload only queues a job, so the note moved from 0050 to step 7 of 0051.
- **Texts that differ from the accepted wireframe:** "il ne contient que" became "elles ne contiennent que", and "solo
  contiene" became "solo contienen", to agree with the plural name of the file.
- **Loading and load error:** they now take the height of what replaces them, so the title stays in place on a desktop. Read
  from the classes, not looked at in a browser.

### Rejected findings
None.

### Not done here
- French non-breaking spaces (ux, INFO): the whole of `fr.json` lacks them, so ticket 0066.
- Labels of Spotify's page in the three languages (ux, INFO): the reviewer could not tell by reading whether they are the exact
  ones, and neither was it checked here. Step 4 below does it.

## How to test by hand
`pnpm qa` (the data is thrown away; logs: `pnpm qa:logs`). Account: `ada@example.com`, with the password `pnpm qa` gives.

1. Log in. Discover shows "Let's start with your listening" and three steps, "Your history" marked as next. One card on a
   narrow window, three side by side on a wide one.
2. Press "How do I get it?". Four gestures to ask Spotify for the file, Discover still marked in the menu.
3. Press "Open Spotify's page". The real Spotify site opens in a new tab.
4. In French, Spanish and English, compare the names in the four gestures with those of Spotify's page.
5. Press "Discover" at the top of the screen. The three steps are back.
