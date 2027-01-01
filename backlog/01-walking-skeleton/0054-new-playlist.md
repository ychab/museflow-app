---
id: "0054"
title: "Ask for a discovery playlist"
epic: 01-walking-skeleton
status: review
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

## Review
Base `origin/wave/1`, five reviewers, one pass. The fixes moved code (`FailedPlaylist` to `features/playlist/`, handed to
Discover by its route) and no reviewer was run again.

| Reviewer | Verdict | Findings (blocker, warning, info) | Fixed | Not fixed |
|---|---|---|---|---|
| architecture | changes needed | 0, 5, 4 | 5 warnings, 3 info | 1 info |
| security | changes needed | 0, 1, 0 | 1 | none |
| test | changes needed | 1, 9, 3 | all 13 | none |
| ux | changes needed | 1, 6, 5 | blocker in part, 6 warnings, 1 info | 4 info, and the storage the blocker proposed |
| docs | changes needed | 0, 2, 2 | all 4 | none |

Fixed, the most severe first:
- A Spotify found disconnected as the form was sent replaced it by `/connect`, and what was typed was lost (ux).
- Nothing checked "Under Reduce Motion, nothing moves" (test): the e2e journey now does, on a making held open.
- What was typed stayed for another account logging in from another tab (security).
- Discover hid the playlist while a history was imported again or a profile built; a direction nobody picked was sent; a
  running job absent from the list was read once only; `FailedPlaylist` knew the API's codes from `ui/`; a Spotify
  disconnected during the making led nowhere (architecture, ux).
- Texts in French and Spanish, "1 track by artists", "Your first playlist" for any later one, a long title at 320 px, the
  focus lost when the making ends (ux); missing assertions (test); product and concept pages (docs).

Rejected, or left as they are:
- **Keep the wish in the browser's storage** across "Connect Spotify" or "Build my profile" (ux): the user chooses to
  leave, and free text would then outlive the screen, to be cleared at each logout. The ticket asks that a refusal keeps
  what was typed: it does.
- **Say that the former choices could not be read** after "Start again" (ux): the form works, empty; the comment in
  `NewPlaylistScreen.tsx` accepts it.
- **Show the 500 character limit**, and **announce the note "Without a direction"** (ux): suggestions, neither in the
  wireframe; the note already describes the group.

Choices that are the owner's (none blocks):
- A dot marks Discover even when the user watched the playlist end on the screen of its job (architecture). Kept: a dot
  stays until its entry is opened, as for an import; `docs/product/playlist.md` says it.
- A Spotify found disconnected as the form is sent now keeps the form, with "Connect Spotify", instead of going to
  `/connect` at once. It follows ADR 0015 ("an error shows where the user acted"); any later reading of the account still
  leads to `/connect`.

## How to test by hand
`pnpm qa`, then the rows of `docs/product/try-it.md` from "Create my first playlist" to `/playlists/new/abc`, as
`ada@example.com` (and `grace@example.com` for the used up budget). The emails are on `http://127.0.0.1:8035`, the logs in
`pnpm qa:logs`. `pnpm qa:down` ends it.
