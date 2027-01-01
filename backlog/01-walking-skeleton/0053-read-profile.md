---
id: "0053"
title: "Read the taste profile"
epic: 01-walking-skeleton
status: review
owner_only: false
depends_on: ["0045", "0052"]
decisions: []
---

## Context
The reward of the first two steps: the portrait the AI drew. `/profile` opens the default profile (the owner, 2027-01-01): the one
with `is_default` in `GET /taste-profiles`, then `GET /taste-profiles/{name}`.

Wireframe: [`V1-Profil`](wireframes/V1-Profil.dc.html). On the desktop, the same content on a wider column: the weights, the traits
and the fingerprint of `V1-ProfilBureau` come in a later wave.

## Plan
1. The archetype, the summary, the way of discovering, what the history tells, the genres now and always, every era with its moods
   (15 at most).
2. The names of the genres and of the moods in the three languages, from the API's lists; one the app does not know shows as it is.
3. Left out, as they come later: "My profiles", "Delete this profile", and the line that promises more on a computer.
4. What the AI did not fill is not shown: no empty title.

## Done when
- An e2e test reads the profile built by the fake AI, on the phone and on the desktop.
- Unit tests: a profile with holes, an unknown genre, two profiles of which the older is the default.
- Everything written by the AI is shown as text only.

## Review

`/review` against `origin/wave/1` (2027-01-01). No finding needs a decision of the owner. No reviewer ran again: no fix
reshaped what it had read. The gates are green after the fixes.

| Reviewer | Verdict | Findings | Fixed |
|----------|---------|----------|-------|
| architecture | pass | 1 INFO | 1 |
| security | pass | 1 INFO | 0, ticket 0070 |
| test | changes needed | 3 WARNING, 2 INFO | 5 |
| ux | changes needed | 1 WARNING, 5 INFO | 3 |
| docs | changes needed | 4 WARNING, 2 INFO | 6 |

The one bug a user would have seen: the API puts moods among the genres, so "Right now" showed a raw `peaceful`. The two
genre lists now leave the moods out, as the wireframe draws them, and the friction is entry 32 of
`backlog/backend-requests.md`, whose issue is still to open.

Fixed: the card shared with Discover is in `src/ui/`; the e2e test ties each genre to its title; unit tests for the moods,
an empty profile, the wait for the portrait and the date shown; "What your listening says about you", "Since the
beginning", "Rock cinématographique"; the product pages and `try-it.md`.

Rejected or left:
- **security, a path parameter not encoded** (INFO): in the generated client, which the API's pattern for names protects
  today. Outside the ticket: 0070.
- **ux, the title moves once the build is known on a desktop** (INFO): the other states of the screen are centred, so a
  wide layout while nothing is known would move them instead. Not seen rendered.
- **ux, the date has no year** (INFO): the wireframe `V1-Profil` draws it so.
- **ux, a second build that runs or fails hides the ready profile** (INFO): the failure is already the owner's question,
  0069; the running one is how 0052 shows a build.

## How to test by hand

`pnpm qa`, then log in as `ada@example.com` with the password it prints. Import
`.e2e/museflow/e2e/assets/streaming-history.zip`, "Build my profile", then open Profile.

1. "Right now" lists "Neo soul" and "Electronic", "Since the beginning" lists "Indie rock" and "Rock": no mood in either.
2. Each era shows its months, then "Melancholic · Peaceful".
3. On a wide window, the same content on a wider column.
4. With the browser in French or Spanish, reload: genres and moods are translated.

The emails are in Mailpit (`http://127.0.0.1:8035`), the logs in `pnpm qa:logs`.
