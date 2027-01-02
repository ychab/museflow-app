---
title: "0024. The loop runs the ready tickets of a wave, under a cap"
---

- **Status:** Accepted, amended by [0026](0026-loop-floors-on-the-quota.md) (when the cap applies, the 5 hours) and [0029](0029-loop-strict-limits-on-the-quota.md) (no cap)
- **Date:** 2026-12-30
- **Decided by:** owner (the script is the agent's)

## Context
[ADR 0022](0022-loop-one-ticket-at-a-time.md) started with one ticket per launch, until the owner knew what one costs. Three went
through it: up to 1 M weighted tokens each, at most 1 point of his week, and 7 to 10 points of his 5 hours for the last two. He
now wants a night run that cannot eat his week.

## Decision
`pnpm loop all` runs the ready tickets of **one wave**, one after the other. `pnpm loop <NNNN>` stays as it was.

- **Each ticket is a `pnpm loop <NNNN>` of its own**, with its locks, its restart of the box and its cleanup. `all` holds one more
  lock, from its first ticket to its last: the trial of the loop and `/post-merge` refuse meanwhile.
- **A blocked ticket does not stop the others** (ADR 0009). A ticket that fails stops them all, and resumes first.
- **The cap: 10 points of the week per launch**, or the number given. It is looked at between two tickets, so one ticket may go
  past it. The figure is the one Claude gives: in whole points, and counting the owner's own sessions too, so the loop may
  stop early. When the week resets, the count starts again from zero.
- **No figure, no next ticket:** the event that carries it was not found in the documentation, and may go with an update.
- **At the limit of the 5 hours, it waits**, by `CLAUDE_CODE_RETRY_WATCHDOG`. A wait longer than 5 h 30, as the week's mostly is,
  fails at once: without that bound, [the documentation](https://code.claude.com/docs/en/errors), read on 2026-12-30, gives no end to it.
- **The laptop is kept awake** by `systemd-inhibit`, its lid excepted.

## Alternatives
- **One process that holds the lock for all the tickets:** the resumption of a ticket and its cleanup would have to be written again.
- **A cap per week, all launches together:** one more state to keep, when launching again is already the owner's decision.
- **A wait written in the script:** it would have to guess the end of the limit from a message, and the reviewers cut by the
  limit would start again from nothing.
- **Waiting for a ticket named by the owner too:** he is there, and may want his next window for himself.

## Consequences
- Under `all`, a session that hangs is cut after 9 hours instead of 3, as it may have waited 5.
- The trial of the loop proves the cap and the settings of the wait. The wait itself was never seen: it needs the real limit.
- Launching again gives 10 more points, and takes once more a dead end whose decisions are all answered.
