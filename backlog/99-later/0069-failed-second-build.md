---
id: "0069"
title: "A second profile whose build failed"
epic: 99-later
status: todo
owner_only: true
depends_on: []
decisions: []
---

## Context
Met by the review of 0052. Several profiles are out of wave 1, but `/profile/build`, opened by its address, still takes a
second name. If that build fails, Discover and Profile show the failure instead of the ready profile, for as long as the
API keeps the job (30 days). Nothing says which of the two the owner wants shown.

## Plan
1. The owner settles what the two screens show, before or with the epic that brings several profiles.
2. Apply it in `profileBuildOf` (`src/api/profiles.ts`).

## Done when
- A failed second build and a ready profile show what the owner settled, proved by a unit test.
