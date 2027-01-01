---
title: "0022. The loop starts semi-automatic: one ticket per launch"
---

- **Status:** Accepted, amended by [0025](0025-claude-reads-what-leaves-the-box.md) (who reads the changed files) and [0024](0024-loop-ready-tickets-under-a-cap.md) (several tickets per launch, the wait for the limit). The live state is `pnpm loop watch` since ticket 0090; `pnpm loop status` is gone since ticket 0091
- **Date:** 2026-12-28
- **Decided by:** owner (the script and its steps are the agent's)

## Context
[ADR 0009](0009-autonomous-loop-workflow.md) describes a loop that picks its tickets, runs several at once and waits by itself for
the usage limit to reset. Nobody knows yet what one ticket costs of a Pro subscription, nor how good its result is. The
owner wants to look at each one first.

## Decision
`pnpm loop <NNNN>` runs **one ticket, named by the owner**, then stops and shows what it used (`scripts/loop.sh`).

- **On the host, only the script.** Sessions, gates and git run in the box ([ADR 0021](0021-loop-micro-vm.md)). The wave comes out as
  commits; nothing is checked out.
- **Two sessions per ticket:** one implements, a fresh one runs the reviewers and fixes what they find. Both on Sonnet; the
  reviewers name their own model.
- **What is merged is what was tested:** the gates note the commit they passed on, and the merge starts from that commit. A wave
  that moved meanwhile is tested again.
- **A step is noted before it runs**, and each one can run twice: `pnpm loop <NNNN>` again resumes after a crash, a kill or a
  reboot. The box is restarted first, as an agent there outlives the script that started it.
- **At the usage limit, it stops** and says when the limit ends. The owner starts it again.
- **A red gate is fixed three times at most**, then the ticket is `blocked` (Dead End Protocol).
- **The live state is `pnpm loop status`**, not `STATUS.md`, which changes only with the commits of the tickets: written live, it
  would leave the owner's files modified all the time.

The rest of ADR 0009 stands. Picking the tickets, running several and waiting for the limit are ticket 0036, decided on measures.

## Alternatives
- **The whole loop at once:** hours of the quota spent before the first look at a result.
- **Waiting for the limit by itself:** Claude Code can do it, but it would start eating the next window with nobody watching.
- **One session for everything:** the reviews would carry the whole history of the implementation, paid again at each turn.
- **A script in TypeScript:** it mostly chains commands, and its neighbours are shell scripts.

## Consequences
- The owner starts each ticket: no night run yet.
- What a ticket used is measured in `.logs/loop/usage.csv`, in weighted tokens, as the backend measures its own.
- The agent could weaken the gates it is judged by, as they are files of the repository. The reviewers read that diff, and the
  script lists for the owner every changed file that may run on his machine. A blocked ticket, whose wave he must check out to
  answer, may change nothing but the tickets and the decisions: the script refuses the rest.
