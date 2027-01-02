---
id: "0094"
title: "The trial of the loop, from a git worktree"
epic: 00-foundations
status: todo
owner_only: true
depends_on: []
decisions: []
---

## Context
On 2027-01-01, `scripts/loop-trial.sh` started from a git worktree stopped a ticket that was running. It looks for the locks of
the loop in the `.logs/` of its own folder, and a worktree has another one: it saw none, then its cleanup shut the box down.
`pnpm box down`, `up` and `destroy` look for them the same way.

Another gap of the same cleanup: it resets the clone of the box. A ticket that was interrupted keeps its uncommitted work there,
with no lock held: a trial run before it resumes would erase that work.

## Plan
1. In a linked worktree, `pnpm loop <NNNN>`, `pnpm loop all`, `loop-trial.sh` and the commands of `loop-box.sh` that stop or change the box refuse, before they touch anything.
2. The trial refuses when the clone of the box has uncommitted work.

## Done when
- From a worktree, each of these commands refuses, and a box that runs still does.
- The trial refuses on uncommitted work in the box, and leaves it there.
