---
id: "0041"
title: "What got stuck in the first wave"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0016"]
decisions: []
---

## Context
The trial of the wave review (ADR 0023, ticket 0016) showed the problems listed in `docs/method/index.md`. It changes
`scripts/loop.sh`, checked with `scripts/loop-trial.sh`, which drives the box from the host.

## Plan
1. The loop: after the list of the ready tickets, also say `/wave <N>`, for when the wave is complete.
2. The loop: say before the review that it stays silent until it ends, often ten minutes.
3. `/wave`, step 2: take the commands from the "How to test by hand" of the tickets, not `pnpm qa` alone.
4. `/wave`, step 1: update the pull request with `gh api -X PATCH`, as `gh pr edit` fails on this repository.
5. `/wave`: no feedback is a normal outcome, never suggest a line.

## Done when
- The loop says both, and its trial passes.
- `/wave` holds the three corrections.
