---
id: "0049"
title: "Discover on the first day"
epic: 01-walking-skeleton
status: in_progress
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
