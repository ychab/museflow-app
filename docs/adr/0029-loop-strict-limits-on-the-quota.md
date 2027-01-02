---
title: "0029. The loop has a strict limit on each share of the quota"
---

- **Status:** Accepted
- **Date:** 2027-01-02
- **Decided by:** owner (the script is the agent's)

## Context
`pnpm loop all` was stopped or paused at a share of the quota **and** 10 points lost since the launch
([ADR 0026](0026-loop-floors-on-the-quota.md), [ADR 0027](0027-loop-pauses-at-60-percent.md)), with a number that replaced
the 10 points of the week. The owner could not tell from these when it would act. The shares were also read from the tickets
alone: a launch knew nothing of them, and began a ticket with the 5 hours nearly full.

## Decision
**No ticket of `pnpm loop all` begins at a limit or above.** Nothing else counts.

| Share | Limit | Replaced by | At the limit |
|-------|-------|-------------|--------------|
| 5 hours | 70% | `--window-hourly <n>` | waits for the reset, then goes on |
| Week | 80% | `--window-weekly <n>` | stops |

- A limit is 1 to 100. The 10 points and the number given to `all` are gone.
- At the launch, a call to the smallest model, in the box, gives both shares before the first ticket.

## Alternatives
- **Keep the 10 points:** a launch below a limit could begin one more ticket above it.
- **Wait at the limit of the week too:** its reset may be days away.
- **Read the figures the last run left:** the other sessions of the owner take from the same quota meanwhile.
- **Ask before every ticket:** between two, the figures of the ticket that just ended are a few seconds old.

## Consequences
- A limit is on what begins, not on what is used: a ticket begun just under it goes past it. Those of 2027-01-01 took up to
  36 points of the 5 hours. At the real limit of the 5 hours its session waits by itself; at that of the week, the loop stops,
  unless its reset is less than 5 h 30 away.
- A launch at 80% of the week or above does nothing without `--window-weekly`.
- What the owner uses during a wait is not read again at its end.
- Each launch costs one small call, and so does a ticket that leaves no figure, a refused one for example.
- Without a figure at the launch, the first ticket begins. After a ticket, no figure of the week stops the loop, and none of
  the 5 hours lets it go on, as in ADR 0026.
