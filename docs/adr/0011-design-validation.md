---
title: "0011. Design: a direction first, wireframes per epic, a UX review per ticket"
---

- **Status:** Accepted
- **Date:** 2026-12-03
- **Decided by:** owner

## Context
Ergonomics matters to the owner, who will not review code but will judge screens. Agents left free on every screen
drift; validating every screen stops the loop.

## Decision
1. **Before the first autonomous wave**, a clickable mockup sets the design direction: visual identity, the main
   journeys. The owner accepts it.
2. **Before each epic**, a UX agent draws the wireframes of its screens; the owner accepts them with the epic's
   tickets, as they carry his navigation and UX rules (ADR 0008).
3. **Each ticket** goes through a UX and accessibility reviewer: conformance to the wireframes and the direction,
   keyboard use, contrast, screen reader labels, mobile layout.

## Alternatives
- **The direction only, then free screens**: faster, but corrections land at the QA, after the code.
- **Nothing upfront, everything at the QA**: fastest start, the most drift.

## Consequences
Each epic has an extra planning step, done before its wave starts. Wireframes live in the epic's folder.
