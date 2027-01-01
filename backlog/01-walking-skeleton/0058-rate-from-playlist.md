---
id: "0058"
title: "Rate from the playlist"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0057"]
decisions: []
---

## Context
Asked by the owner (ticket 0003): rate without leaving the playlist. A tap on "to rate" unfolds the scores under the track; a score
given opens the next one to rate.

Wireframes: [`V1-PremierePlaylist`](wireframes/V1-PremierePlaylist.dc.html),
[`V1-PlaylistBureau`](wireframes/V1-PlaylistBureau.dc.html).

## Plan
1. The scores unfold under one track at a time. A track already rated opens the same way, to correct it.
2. The same saving as 0057, its failure said under the track. What the two screens share moves to `ui/` or to one feature (ADR
   0017).
3. The count of the tracks left to rate follows.

## Done when
- An e2e test rates two tracks from the playlist, and `/rate` no longer offers them.
- With the keyboard, the focus follows to the next track's scores.
