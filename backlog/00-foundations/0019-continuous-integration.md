---
id: "0019"
title: "Continuous integration"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0006", "0008", "0011"]
decisions: []
---

## Context
The gates only ran on the developer's machine: nothing proved that what reaches `main` passes them. The owner wants the
backend's requirements here too (ychab/museflow, `.github/workflows/ci.yml` and `renovate.json`).

## Plan
1. On each pull request to `main` and each push to it: `make lint`, `make build`, `make test`, in a job named `test`; skipped
   when only the docs change.
2. The coverage sent to Codecov, as the backend does.
3. knip in `make lint`, the counterpart of the backend's deptry: a dependency, a file or an export nothing uses.
4. Renovate's configuration, the backend's without its automatic merge: only the owner merges into `main` (ADR 0009).

## Done when
- The `test` job is green on the pull request of this ticket, browser tests included.
- A deliberate error turns it red.

## Left for the owner
The secret `CODECOV_TOKEN`, Renovate's access to the repository, and the protection of `main` (0017).
