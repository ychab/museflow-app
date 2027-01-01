---
id: "0045"
title: "The backend with the default profile"
epic: 01-walking-skeleton
status: in_progress
owner_only: false
depends_on: []
decisions: []
---

## Context
The backend lets the user choose the default taste profile since 2027-01-01 (ychab/museflow#650): `is_default` on a profile, `PUT
/taste-profiles/{name}/default`, and a discovery that names no profile takes the default one. The Profile entry opens it (ADR 0015),
so the app needs this contract. Nothing else changed in the schema since the pinned commit.

## Plan
1. `api/BACKEND_SHA` at ychab/museflow@40613d216d63b74b22e0e00cf1c5a2732f20cd26, then `pnpm api:sync`.
2. Nothing of the new route is used yet: choosing another default comes with the list of the profiles, in a later wave.

## Done when
- `pnpm check` and `pnpm test` are green on the new commit.
