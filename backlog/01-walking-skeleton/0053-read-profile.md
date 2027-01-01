---
id: "0053"
title: "Read the taste profile"
epic: 01-walking-skeleton
status: in_progress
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
