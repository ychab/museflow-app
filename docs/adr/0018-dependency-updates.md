---
title: "0018. Dependency updates: Renovate merges what the tests can judge"
---

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** owner

## Context
ADR 0009 keeps `main` for the waves the owner merges. Applied to the updates of the dependencies, it would ask him for a
merge every week, on packages he does not know. The backend already lets Renovate merge the small ones.

## Decision
Renovate opens a pull request per group of updates, for versions at least 7 days old, and:
- **minor and patch**: merges it once every check is green;
- **major, of a test tool**: the same, since the tests themselves show whether it works;
- **any other major**: leaves it to the owner.

This is the only exception to ADR 0009: everything else reaches `main` through the owner's merge.

## Alternatives
- **The owner merges everything**: safest on paper, but updates pile up, security fixes included.
- **Everything automatic**: a major of React or of the router can change what the user sees without failing a test.

## Consequences
- The safety rests on the CI (`.github/workflows/ci.yml`), made mandatory on `main` by ticket 0017.
- A bug that no test catches can reach `main` through an update: `git revert` of its merge undoes it.
- An update of orval fails the lint until `make api-sync` has run: it is never merged by itself in that case.
