---
id: "0038"
title: "Tests as specifications"
epic: 00-foundations
status: todo
owner_only: false
depends_on: ["0015"]
decisions: []
---

## Context
The owner reads the tests as the specification of the app: `tests/AGENTS.md` (ticket 0015) says how they are written. The
reference tests predate it, and every later ticket copies them.

- `logIn()`, `askForTheLink()` and `chooseAPassword()` (`tests/unit/auth/`) hide the values that the tests check afterwards.
- Three tests wait a fixed 100 ms before they check that a button stays disabled (`login.test.tsx`, `register.test.tsx`).

## Plan
1. These helpers take their values from the test, as `logIn` of `tests/e2e/auth.test.ts` does.
2. Replace each fixed wait by an event. If none proves that nothing more happens, keep the wait and say why in a comment.
3. Read the other tests against `tests/AGENTS.md`.

## Done when
- No helper of a test holds a value that the test checks.
- No fixed wait is left without its reason, and each of the three tests still fails when its button is enabled again too early.
