---
epic: 01-walking-skeleton
title: Walking skeleton of the whole journey
status: planned
wave: 1
---

## Goal
A user goes through the whole MuseFlow journey in the app, on a phone or a desktop: connect Spotify, import the
streaming history, build a taste profile, get a discovery playlist, rate its tracks. A thin, plain thread with happy
paths only, to see the top of the mountain early and to set the hard patterns first: the upload, the background jobs
and their polling at the pace of the API's `Retry-After`, the paid jobs capped by the budget (`429`). Later waves thicken each step.

## Scope
- In: Spotify connect (`POST /{provider}/connect`, `/connect/complete`, the `/spotify/callback` page), history import (the upload, its job), the job
  list and polling (`/jobs`), taste profile build and read (`/taste-profiles`), a discovery playlist (`/playlists`),
  the rating loop on its tracks (`/tracks/unrated`, `PUT /tracks/{id}/rating`).
- In, from the backend's answer (`backlog/backend-requests.md`, entry 5): a Spotify connection revoked on Spotify's
  side still shows as connected; the error code of a job or a request is what tells the app, which then offers to
  connect again.
- Out: the account (forgotten password, password and email change, deletion), the tracks search and delete, the
  stats, the blacklist, the exploration and history playlists, the other rating sources,
  error states beyond a generic one. Each gap seen is written as a ticket of a later epic, not built.

- In, the backend has it since 2026-12-25: push notifications when a job ends (ADR 0014, ticket 0018).

## Wireframes
To come (ADR 0011), drawn from the accepted design direction (ticket 0003).

## Done when
- The owner runs the journey on the local stack, on his phone's screen size and on a desktop, from an empty account to
  a rated playlist.
- Every gap noticed on the way is a ticket.
