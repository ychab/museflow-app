---
id: "0091"
title: "A tree of the loop"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0090"]
decisions: []
---

## Context
Asked by the owner on 2027-01-01, during wave 1: the list of `pnpm loop` does not show which ticket unblocks which, nor
where the loop is. The commands are also hard to guess: three views, each with one question, and a help.

## Plan
1. `pnpm loop`, `--help` and `help`: the commands. Anything unknown shows them too, and fails.
2. `pnpm loop tree`: the tickets of the open waves under what they wait for, the done ones included, the current one marked.
3. `pnpm loop usage`: what the tickets used. `pnpm loop status` goes: its other lines are in `watch` and `tree`.

## Done when
- The trial of the loop passes, its cases for the tree and the help included.
- The owner has read the tree during a wave.
