---
id: "0068"
title: "The accessibility check survives a page that leaves"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: []
decisions: []
---

## Context
Met during 0051. `connect.test.ts`, "a user who refuses at Spotify", failed in two runs on mobile:
`page.evaluate: TypeError: Cannot read properties of undefined (reading 'run')`, from `tests/e2e/accessibility.ts`. The
check injects axe, then runs it: when the page leaves for Spotify's in between, the next one has no axe. The check only
passes over the other form of this race, "Execution context was destroyed".

The fix and its test landed with 0052, whose gates this race turned red: this ticket has only to verify them.

## Plan
1. The check passes over a page that left between the injection and the run, and checks the next screen in its turn.

## Done when
- A test of the check: a page that leaves during it fails nothing.
- What the check refuses still fails the test.
