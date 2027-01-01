---
epic: 01-walking-skeleton
title: Walking skeleton of the whole journey
status: accepted
wave: 1
---

## Goal
A user goes through the whole MuseFlow journey in the app, on a phone or a desktop: connect Spotify, import the
streaming history, build a taste profile, get a discovery playlist, listen to its tracks and rate them. A thin, plain thread, to
see the top of the mountain early and to set the hard patterns first: the upload, the background jobs and their polling at the
pace of the API's `Retry-After`, the paid jobs capped by the budget (`429`). Later waves thicken each step.

## Scope
Settled with the owner on 2027-01-01.

- **In:**
  - the frame: four entries (Discover, Rate, Profile, Account), the budget in sight and its screen, the place of an error on a wide
    screen;
  - the journey: Spotify, the request of the file, the import, one profile built and read, a discovery playlist, its tracks rated one
    by one or from the playlist, play and pause;
  - the page "Your data" (0044), before the import: it is the first time the app sends a history to an AI;
  - a smaller Account: the history imported again, Spotify, "Your data", the notifications, the logout;
  - the app on the home screen and a notification when a job ends (ADR 0014).
- **Out, each for a later wave:**
  - the statistics, and their entry; on the phone, a list to choose from in place of the three tabs is to settle then;
  - several profiles: their list, another default (the API has it since ychab/museflow#650), the deletion,
    and what Discover and Profile show when the build of a second profile fails beside a ready one (today, the failure);
  - the weights, the traits and the fingerprint of the profile on the desktop;
  - the swipe mode, the bar to move in a track, the two thumbs on a playlist (not urgent);
  - the theme, the language and the way to rate in the Account; the rest of the account (`backlog/02-account/`);
  - the search and the deletion of tracks, the blacklist, the exploration and history playlists, the other rating sources.
- Each gap seen is written as a ticket of a later epic, not built.

## Tickets

```mermaid
flowchart TD
  t27["0027 place of an error"] --> t46["0046 four entries"]
  t46 --> t47["0047 budget"] & t48["0048 connect Spotify"] & t44["0044 your data"]
  t48 --> t49["0049 first day"] --> t50["0050 import"]
  t44 --> t50 --> t51["0051 running job"] --> t52["0052 build the profile"]
  t47 --> t52
  t45["0045 backend: default profile"] --> t53["0053 read the profile"]
  t52 --> t53 & t54["0054 ask for a playlist"]
  t45 --> t54 --> t55["0055 playlist"]
  t55 --> t56["0056 Discover with playlists"] & t57["0057 rate one by one"]
  t57 --> t58["0058 rate from the playlist"] --> t59["0059 listen"]
  t44 & t50 --> t60["0060 Account"]
  t51 --> t61["0061 home screen"] --> t18["0018 notifications"]
  t52 & t54 & t60 --> t18
  t53 & t56 & t59 & t60 & t18 --> t62["0062 whole journey"]
  t46 --> t64["0064 provider in the texts"]
```

The trial of the notifications on real phones needs HTTPS: it waits for the first deployment (0063, in `backlog/99-later/`).

## Wireframes
In [`wireframes/`](wireframes/), copied from the owner's private
[canvas](https://claude.ai/artifact/S6ND8E2NeXi3DBQQT2WqSU), which a session of the loop cannot open. Each ticket names its own. They
are read as text: the words, the sizes and the colours are in them; `{{…}}` is filled by the script at the bottom.

- What a ticket leaves out wins over the drawing: the phone's screens still show Stats, the bar of the track, the thumbs.
- They are drawn in the dark theme, in French. The app follows the device's theme, in the three languages.
- A screen that is not drawn on the desktop keeps the phone's column, centred beside the menu.
- All accepted by the owner: the phone's screens on 2026-12-26; "Your data", its text and the desktop screens on 2027-01-01.

## Done when
- The owner runs the journey with `pnpm qa`, at a phone's size and on a desktop, from an empty account to a rated playlist.
- The owner runs it once with `pnpm demo`, on real data: a real file, a real profile, a playlist heard in Spotify.
- Every gap noticed on the way is a ticket.
