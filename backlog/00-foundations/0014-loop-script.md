---
id: "0014"
title: "The loop script"
epic: 00-foundations
status: todo
owner_only: false
depends_on: ["0012", "0013"]
decisions: []
---

## Context
ADR 0009: one fresh Claude session per ticket, gates, reviewers, fixes, merge into the wave branch; resume after the
usage limit; adaptive parallelism in worktrees; blocking decisions; desktop notifications; `STATUS.md`.

## Plan
1. Pick the ready tickets (status `todo`, dependencies done, epic accepted, not `owner_only`).
2. Run a ticket: branch, session, gates, reviewers, fixes, merge, status.
3. Detect the usage limit, wait for its reset, resume; restart safely after a crash or a reboot.
4. Parallel tickets in worktrees when the graph allows; a merge conflict gets its own session.
5. Notifications and `STATUS.md`; a measure of the usage per ticket, for the Method docs.

From the backend's `.claude/` (ychab/museflow@bd431dbe): one `gates.sh` that runs every gate the same way and stops
at the first failure; a guard that refuses a merge from a HEAD the gates and reviewers did not validate (its
`pre-pr-gate.sh` hook, a marker holding the validated SHA); a `SessionEnd` hook that logs the weighted tokens of the
session and its subagents (`usage.py`), here per ticket; a post-merge step that cleans the branch and names the next
ticket. Here the loop script, not a skill a person calls, chains them.

## Done when
- The loop ran a trivial ticket end to end inside its container, and resumed after being killed mid-ticket.
