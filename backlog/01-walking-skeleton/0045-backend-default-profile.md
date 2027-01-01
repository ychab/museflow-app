---
id: "0045"
title: "The backend with the default profile"
epic: 01-walking-skeleton
status: review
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

## Review
Base `origin/wave/1`.

| Reviewer | Verdict | Findings | Fixed |
|----------|---------|----------|-------|
| architecture | pass | none | — |
| security | pass | 1 INFO | 0 |
| docs | changes needed | 1 WARNING | 1 |

| Reviewer | Severity | File and line | Finding | What was done |
|----------|----------|---------------|---------|---------------|
| docs | WARNING | `STATUS.md:29` | **Next** still counted 0045, already listed as done | Fixed: 19 tickets |
| security | INFO | `src/api/generated/museflow.ts:1413` | The profile's `name` goes into the path without encoding | Rejected, below |

No finding is about a choice of the owner.

### Rejected findings
- **Path parameter not encoded (security, INFO):** nothing calls the new route, the file is generated and never edited by hand,
  and the generated routes already there do the same. The reviewer calls it a precaution, not a violation: the screen that
  first takes a profile's name from the app's URL is where to check it against the contract's pattern.

### How to test by hand
Nothing to try: the user sees no change.
