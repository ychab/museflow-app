---
id: "0037"
title: "No ticket during a trial"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0014"]
decisions: []
---

## Context
The trial of the loop (`scripts/loop-trial.sh`) refuses to start while a ticket runs, as it resets the box. The reverse
is not refused: between two of its tickets the lock of the loop is free, and `pnpm loop <NNNN>` can take the box.

## Plan
`pnpm loop <NNNN>` refuses while `.logs/loop-trial.lock` is held, except for the loop the trial runs itself.

## Done when
- A ticket started during a trial is refused, and the trial still passes.
