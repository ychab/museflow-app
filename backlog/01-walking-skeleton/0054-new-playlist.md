---
id: "0054"
title: "Ask for a discovery playlist"
epic: 01-walking-skeleton
status: in_progress
owner_only: false
depends_on: ["0045", "0052"]
decisions: []
---

## Context
What the app is for. `POST /playlists/discovery` takes an optional wish, a direction and a number of tracks, and answers with a job.
It names no profile: the API takes the default one.

Wireframes: [`V1-NouvellePlaylist`](wireframes/V1-NouvellePlaylist.dc.html), [`V1-Composition`](wireframes/V1-Composition.dc.html).

## Plan
1. `/playlists/new`: the wish (500 characters at most), the direction, the number of tracks (1 to 30, 10 at first), and the button
   that says it uses the AI budget.
2. `/playlists/new/:jobId` (the owner, 2027-01-01): the playlist being made, its step in words, which may go back. It survives a
   reload, and leads to the playlist once ready. The user may leave: Discover shows the same job.
3. The errors: budget used up, no profile ready, nothing new found, a job that failed. What was typed is kept.
4. A job that is not a playlist of this user: "This page does not exist".

The button is `PaidButton` (`ui/PaidButton.tsx`, or `Form` with its `paid` prop). The route hands it `renewsAt` with
`features/budget/Renewal.tsx`, as `/profile/build` does. "Create my first playlist", on a ready Discover
(`features/discover/ReadyProfile.tsx`, 0052), already leads to `/playlists/new` by a plain string, as "New playlist" at the bottom of the profile does
(`features/profile/Portrait.tsx`, 0053): make both typed links.

## Done when
- An e2e test asks for a playlist, reloads during the making, and reaches `/playlists/:id`.
- Unit tests: each error of step 3, a step that goes back.
- Under Reduce Motion, nothing moves.
