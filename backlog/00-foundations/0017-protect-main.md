---
id: "0017"
title: "Protect main before the first wave merge"
epic: 00-foundations
status: todo
owner_only: true
depends_on: ["0014"]
decisions: []
---

## Context
ADR 0009: `main` only receives merged waves, by the owner. Until the loop runs, the framing is committed straight to
`main`; a rule would only get in the way. Once the loop exists, nothing may reach `main` but the owner's merge.

## Plan
On ychab/museflow-app, a ruleset on `main`: changes through a pull request only, the check `test` (0019) green, no force push,
no deletion; the loop's
token (if it has one) cannot bypass it.

## Done when
- A direct push to `main` is refused, and the first wave lands through a pull request the owner merged.
