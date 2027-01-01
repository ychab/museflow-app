---
id: "0055"
title: "The playlist"
epic: 01-walking-skeleton
status: in_progress
owner_only: false
depends_on: ["0054"]
decisions: []
---

## Context
The playlist as the user gets it: its tracks, why they were chosen, and the way to Spotify. `GET /playlists/{id}` gives the tracks
with their scores; `GET /tracks/covers` gives the covers apart, so that the list never waits for them.

Wireframes: [`V1-PremierePlaylist`](wireframes/V1-PremierePlaylist.dc.html),
[`V1-PlaylistBureau`](wireframes/V1-PlaylistBureau.dc.html), without the scores to tap (0058), the playback (0059), nor the two
thumbs (a later wave).

## Plan
1. `/playlists/:id`: the cover, the title, how many tracks are left to rate, "Open in Spotify", "Why these tracks?", and the tracks
   with their score or "to rate".
2. A shared cover: a plain square first, then the image. Never covered, cropped, blurred nor animated (Spotify's rules, ticket
   0003). The Content-Security-Policy opens for the images of Spotify's servers only.
3. The colour of the band from the main genre of the playlist, a neutral one without it, readable in both themes.
4. The links go only to `https` addresses. The names of the tracks and of the artists are shown as text only.
5. Make typed links of the two that lead here by a plain string: `features/discover/FirstSteps.tsx` and
   `features/playlist/MakingScreen.tsx`, and drop the "not built yet" of `docs/product/`.

## Done when
- An e2e test opens the playlist made by the fake AI and sees its tracks and its reason.
- Unit tests: a playlist without a cover, covers that do not come, another user's playlist, an address that is not `https`.
- No violation of the security policy.
