---
id: "0090"
title: "A live screen for the loop"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0036", "0089"]
decisions: []
---

## Context
Asked by the owner on 2027-01-01, during wave 1: `pnpm loop status` does not say whether the loop still works, nor what it takes
next. The number leaves room for the tickets that wave 1 writes meanwhile.

## Plan
1. `pnpm loop watch`: the state and its reason, the last 3 tickets, the current one with its branch, the next 3, the quota.
2. The loop notes what the screen can't read elsewhere: the time of each step, and why it stopped.

Out of scope: acting from that screen (stop after this ticket, change the cap), which the owner may want later.

## Done when
- The trial of the loop passes, its cases for the screen included.
- The owner has followed a ticket with it.
