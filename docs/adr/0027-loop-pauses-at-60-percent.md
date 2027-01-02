---
title: "0027. The loop pauses at 60% of the 5 hours"
---

- **Status:** Accepted, amended by [0029](0029-loop-strict-limits-on-the-quota.md) (strict, from 70%)
- **Date:** 2027-01-01
- **Decided by:** owner

## Context
[ADR 0026](0026-loop-floors-on-the-quota.md) lets `pnpm loop all` begin a ticket as long as the 5 hours are under 80%. On
2027-01-01, a ticket begun at 72% ended at 94%. Those of that day took up to 36 points, where ADR 0026 counted on 22 at most.

The owner wants to use the pause to test what is done. That needs Claude, to read what the box wrote before it is checked out
([ADR 0025](0025-claude-reads-what-leaves-the-box.md)) and to fix what the test shows: 6% is not enough.

## Decision
**The 5 hours pause the loop from 60%**, instead of 80%. The rest of ADR 0026 stands: 10 points lost since the launch, a wait for
the reset, and 80% for the week.

## Alternatives
- **70%:** a ticket begun just under it could still reach the real limit.
- **Guess what the next ticket takes, and begin it only if it fits:** nothing tells its size before it runs.
- **60% for the week too:** at that floor the loop stops instead of waiting, and what is left at the reset is lost.

## Consequences
- The 40% left are not a promise: a ticket begun at 59% may end around 95%. A launch begun above 50%
  pauses only 10 points later: a ticket may then begin at up to 68%, and reach the real limit.
- The loop does less in each window, so a wave takes longer.
- A `pnpm loop all` already running keeps the floor it began with.
