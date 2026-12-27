---
id: "0033"
title: Browser tests without make
epic: 00-foundations
status: todo
owner_only: true
depends_on: ["0031"]
decisions: []
---

## Context
This repository has no `Makefile` (ADR 0020), but the browser tests and the demo still need `make`:
`scripts/backend.sh` runs the `e2e-*` targets of the backend's `Makefile`. The owner wants to see later how to drop it
(2026-12-27).

## Plan
The owner picks one:
- **A.** `scripts/backend.sh` calls `docker compose` itself: no `make`, and a copy of the backend's recipes that breaks
  when they change.
- **B.** The backend offers its e2e stack without `make` (a compose file that does it all): a backend request.
- **C.** Keep `make`: the backend's commands are the backend's business.

## Done when
- The choice is made, and applied if it is A or B.
