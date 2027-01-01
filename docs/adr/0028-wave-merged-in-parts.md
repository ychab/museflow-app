---
title: "0028. A wave may reach main in parts"
---

- **Status:** Accepted
- **Date:** 2027-01-01
- **Decided by:** owner

## Context
[ADR 0023](0023-wave-review-in-its-pull-request.md) has the owner test a wave once, when its last ticket ends. Wave 1 has more than
twenty tickets: after twelve, it already changed 200 files. Tested at once, it is a very long session and a very big pull request,
while the owner waits for the 5 hours to reset with nothing to do.

## Decision
- **A part of a wave is all of it up to one merged ticket,** chosen where the journey makes sense. Claude proposes it, the owner confirms.
- **`/qa <N>`** reads the part ([ADR 0025](0025-claude-reads-what-leaves-the-box.md)), puts it on a branch `qa/<N>-<name>`, and gives the
  steps to test. A small defect is fixed on that branch with the owner, the rest becomes tickets.
- **`/pr <N>`** opens its pull request on `main`, once the owner says it is good. He merges it.
- **`/post-merge`** then merges `main` back into the wave, so that the next tickets start from the fixes.
- **`/wave <N>` stays,** for the last part and the end of the epic.
- **The skills never stop the loop:** they tell the owner when it runs, and how to stop it.

## Alternatives
- **Smaller waves:** the scope of a wave is a journey, and the quota cuts it anywhere.
- **Replace `/wave`:** the owner wants a step that marks the end.
- **Pick the tickets of a part one by one:** they are built on each other, so leaving one out means taking its code out by hand.
- **Test on the wave itself:** the loop can't move a branch that is checked out, so it would have to stop.
- **A command that stops the loop after its ticket:** Ctrl+C is enough, as a ticket resumes where it stopped.

## Consequences
- `main` holds an unfinished journey between two parts, with screens that lead nowhere yet. Nothing is deployed from it today.
- Each part costs a read, the gates and a pull request. The next read starts where it ended, unless the cut comes before what was
  last read: that commit may hold what a later ticket removed, so it is read in full.
- The tickets written during a test reach the loop only after `/post-merge`.
- If the loop built tickets since the cut, bringing `main` back may conflict, in `STATUS.md` above all, which each ticket changes.
  Claude then solves it in `/post-merge`, after a read of the wave, and the loop waits.
