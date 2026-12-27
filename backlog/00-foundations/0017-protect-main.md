---
id: "0017"
title: "Protect main before the first wave merge"
epic: 00-foundations
status: done
owner_only: true
depends_on: ["0019"]
decisions: []
---

## Context
ADR 0009: `main` only receives merged waves, by the owner. Until the loop runs, the framing is committed straight to
`main`; a rule would only get in the way. Once the loop exists, nothing may reach `main` but the owner's merge.

## Plan
On ychab/museflow-app, a protection of `main`: changes through a pull request only, the check `test` (0019) green on an
up-to-date branch, no force push, no deletion. It holds for administrators too: the agents act with the owner's account.

Brought forward by the owner on 2026-12-27, before the loop (0014): Renovate now merges into `main` (ADR 0018).

## Done when
- A direct push to `main` is refused, and the first wave lands through a pull request the owner merged.
