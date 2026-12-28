---
id: "0014"
title: "The loop script"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0012", "0013"]
decisions: []
---

## Context
ADR 0009: one fresh Claude session per ticket, gates, reviewers, fixes, merge into the wave branch; resume after the
usage limit; adaptive parallelism in worktrees; blocking decisions; desktop notifications; `STATUS.md`.

The owner asked on 2026-12-27 to start **semi-automatic**: one ticket per launch, then the script stops and shows what the ticket
used of the quota. A cap ("stop once the week has lost 10%") comes next, if a script can read that figure: to check.

The box (0012, ADR 0021): the script runs on the host, where the notifications are, and starts each session, each gate and
each git command by `pnpm box run`: a hook or a script the agent changed must never run on the host. The script itself runs
from the owner's clone, for the same reason. A branch reaches the box by `git fetch origin` there (the owner's clone,
read-only), and leaves it by `pnpm box fetch` here.
The box stops by itself when its last command ends, the e2e stack with it. A start can fail for a few seconds (Docker's
sign-in): try again before calling it an error. No `pnpm box up` while a ticket runs.

## Plan
1. Pick the ready tickets (status `todo`, dependencies done, epic accepted, not `owner_only`).
2. Run a ticket: branch, session, gates, reviewers, fixes, merge, status.
3. Detect the usage limit, wait for its reset, resume; restart safely after a crash or a reboot.
4. Parallel tickets in worktrees when the graph allows; a merge conflict gets its own session. The e2e stack is one for
   all the worktrees (one compose project, port 3000): their e2e runs queue on a lock. The owner chose this on
   2026-12-27; a stack per worktree only if the measured wait calls for it.
5. Notifications and `STATUS.md`; a measure of the usage per ticket, for the Method docs.

From the backend's `.claude/` (ychab/museflow@bd431dbe): one `gates.sh` that runs every gate the same way and stops
at the first failure; a guard that refuses a merge from a HEAD the gates and reviewers did not validate (its
`pre-pr-gate.sh` hook, a marker holding the validated SHA); a `SessionEnd` hook that logs the weighted tokens of the
session and its subagents (`usage.py`), here per ticket; a post-merge step that cleans the branch and names the next
ticket. Here the loop script, not a skill a person calls, chains them.
`scripts/post-merge.sh` (0033) covers a pull request the owner merged, not the loop's own merges into the wave nor its
worktrees: those need their own cleanup.

## Split
ADR 0022 keeps here one ticket per launch. Picking the tickets, the wait for the limit, the cap and the parallel runs are 0036.

## Done when
- The loop ran a trivial ticket end to end inside its container, and resumed after being killed mid-ticket.

## Result
On 2026-12-28, `pnpm loop 0034` was killed (`kill -9`) while its first session was committing, started again, and merged the
ticket into `wave/0`: 11 minutes, 0.42 M weighted tokens.

`scripts/loop-trial.sh` covers the rest with a fake Claude, for free: the red gates, the dead end, the usage limit, the blocking
question, a kill at each step, a wave that moves, a hostile box. What was corrected after 0034, on its figures and on the
findings of the reviewers, ran in that trial only, not yet on a real ticket.
