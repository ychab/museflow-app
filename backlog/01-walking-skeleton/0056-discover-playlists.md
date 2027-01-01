---
id: "0056"
title: "Discover with its playlists"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0055"]
decisions: []
---

## Context
Once there is a playlist, Discover stops being a list of steps and becomes the home of the app. `GET /playlists` gives them, the
newest first, without their tracks.

Wireframes: [`V1-AccueilPlaylist`](wireframes/V1-AccueilPlaylist.dc.html) on the phone, [`Bureau`](wireframes/Bureau.dc.html) on the
desktop, its left column as in `V1-DepartBureau`.

## Plan
1. The last playlist at the top, with how many tracks are left to rate, read from the playlist itself; below, the others, with "Show
   more" past the first page.
2. "New playlist", with its "+", always in reach.
3. A job still running shows above them, with the component of 0051.

## Done when
- An e2e test: after the first playlist, Discover shows it and leads to it.
- Unit tests: one playlist, more than a page, all rated, a playlist being made.
