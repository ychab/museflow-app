---
title: "0026. The loop uses the quota freely up to 80%"
---

- **Status:** Accepted, amended by [0027](0027-loop-pauses-at-60-percent.md) (the 5 hours, from 60%) and [0029](0029-loop-strict-limits-on-the-quota.md) (strict limits, no cap)
- **Date:** 2027-01-01
- **Decided by:** owner (the script is the agent's)

## Context
The cap of [ADR 0024](0024-loop-ready-tickets-under-a-cap.md) stopped the loop after 10 points of the week, even with most
of the week left two days before its reset: that share is then lost. And nothing kept the 5 hours for the owner: on
2027-01-01 the loop used them up, then waited for the reset, and so would any other session of theirs.

## Decision
`pnpm loop all` looks at both shares between two tickets, with one rule: **at 80% or more, and 10 points lost since the
launch**.

- **The week:** it stops. The number given to `all` still replaces the 10 points, so it changes nothing under 80%.
- **The 5 hours:** it waits for the reset, then goes on. The 10 points are fixed.

Each window counts its own points: after a reset, they start from nothing, and only the 80% condition still counts.

Without a figure of the week, the loop stops, as before. Without one of the 5 hours, it goes on, since a session that
reaches the real limit waits by itself. [ADR 0024](0024-loop-ready-tickets-under-a-cap.md) turned down a wait written in
the script, as it would guess the end of the limit: this one reads the reset time that Claude gives, and cuts no session.

## Alternatives
- **A cap that follows the time left before the reset:** it needs the worth of 5 hours in points of the week, which Claude
  does not give, and would be guessed from a few tickets.
- **A floor of 60%:** more of both left to the owner, and more of the week lost.

## Consequences
- The 20% left are not a promise: a ticket that begins just under 80% goes past it (4 to 22 points of the 5 hours for
  those of 2027-01-01). A launch begun above 70% stops only 10 points later: up to 89% for one begun at 79%, plus the
  last ticket.
- A night run may now take the week up to 80%.
- A session that reaches the real limit still waits by itself, as in ADR 0024.
