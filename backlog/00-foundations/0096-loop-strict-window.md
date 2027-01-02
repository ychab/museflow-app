---
id: "0096"
title: "Strict limits on the quota, known from the launch"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0092"]
decisions: []
---

## Context
Asked by the owner on 2027-01-02 ([ADR 0029](../../docs/adr/0029-loop-strict-limits-on-the-quota.md)). The loop learnt the
shares of the quota only after a ticket: launched again with the 5 hours nearly full, it began one instead of waiting. And
the 10 points lost since the launch, on top of each floor, made it hard to tell when it would act.

## Plan
1. `pnpm loop all` reads both shares before its first ticket, with the smallest call there is.
2. One rule, there and between two tickets: no ticket begins at a limit or above. 70% of the 5 hours, where it waits; 80% of
   the week, where it stops.
3. `--window-hourly <n>` and `--window-weekly <n>` replace them for one launch, up to 100. The number given to `all` is gone.

## Done when
- The trial of the loop passes, with its new cases: a launch past each limit, each flag, a ticket that ends less than 10 points
  above the limit.
- A real launch prints `The 5 hours are at N%` before its first ticket.
