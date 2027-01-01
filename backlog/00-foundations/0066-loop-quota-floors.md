---
id: "0066"
title: "The loop uses the quota freely up to 80%"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0036"]
decisions: []
---

## Context
Asked by the owner on 2027-01-01, during wave 1 ([ADR 0026](../../docs/adr/0026-loop-floors-on-the-quota.md)): the cap
of `pnpm loop all` stops it too early late in the week, and nothing keeps the 5 hours for their own sessions.

## Plan
1. The week: stop only at 80% or more, once the cap is reached.
2. The 5 hours: the same rule, with a wait for the reset instead of a stop.

## Done when
- The trial of the loop passes, its cases for both rules included.
