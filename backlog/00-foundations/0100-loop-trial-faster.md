---
id: "0100"
title: "Faster loop trial"
epic: 00-foundations
status: todo
owner_only: true
depends_on: []
decisions: []
---

## Context
Asked by the owner on 2027-01-02, after ticket 0097. `./scripts/loop-trial.sh` takes well over 10 minutes, and no ticket
of the loop can run meanwhile. One red case meant running all of them again: the owner waited about 45 minutes for a fix
that only three cases exercise.

## Plan
1. Cut the trial into groups that set up their own state: today each case builds on the ones before it.
2. `./scripts/loop-trial.sh <group>…` runs those groups alone, and the run ends by naming the red ones.
3. The cases that need no box (`loop stats`, the help) run on the host, without the lock that refuses a ticket.
4. Measure where the time goes first: the cases that wait for a reset of the quota are the likely part.

## Done when
- A change of `scripts/loop-stats.sh` is tried in less than a minute, while a ticket runs.
- A red group can be run again alone.
- The full trial still covers every case it covers today.
