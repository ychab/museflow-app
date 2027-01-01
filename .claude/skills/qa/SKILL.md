---
name: qa
description: Prepares and follows the owner's tests of a finished part of a wave, while the rest is still being built - the cut, the test plan, the fixes, the tickets. Use when he wants to test before the wave is complete, or has feedback on such a part.
argument-hint: "<the number of the wave>"
---

The wave is `wave/<N>`, `<N>` = `$ARGUMENTS`. A **part** is everything up to one merged ticket, on its own branch `qa/<N>-<name>`
(ADR 0028). `/pr <N>` then takes it to `main`. `/wave <N>` still ends the wave. **End every step with "Your turn" and the exact commands.**

Work from the main checkout, never a linked worktree: the locks of the loop are not seen from there.

**The loop:** `for lock in .logs/loop/lock .logs/loop/all.lock; do flock --nonblock "$lock" true || echo runs; done`. If it runs, or
waits for the 5 hours, tell him that it shares his quota, and that Ctrl+C in its terminal stops it, `pnpm loop all` resuming it
where it was. Never stop it yourself. The tests do not need it stopped: go on if he prefers.

Look for a branch `qa/<N>-…`, say in one line where things stand, then:

- none: **1**. One part at a time: the next begins once this one is merged;
- a line without an arrow in `waves/<N>/FEEDBACK.md` there, or feedback in his message: **3**;
- he says it is good: `/pr <N>`;
- otherwise: give him the plan of **2** again.

## 1. The cut
1. What can be cut: `git log --first-parent --merges --format='%H %s' main..wave/<N>`, one merge per finished ticket. A ticket
   under way is not on the wave, so never in a part. A part is **all** that comes before the cut: nothing in the middle can be left out.
   A "Merge main into wave/<N>" there is the end of the last part, not a ticket: never cut before it, or its fixes would be missing.
2. Read the tickets, and propose the last merge after which the journey makes sense: a screen that leads to one not built yet
   belongs to the next part. Say what the part lets him do, the tickets left for later, and the dead ends he will still meet. Wait for his yes.
3. Follow [`../wave/read.md`](../wave/read.md), with `<tip>` = the commit of the cut.
4. `git switch --no-track -c qa/<N>-<name> <tip>`: this commit, never the tip of the wave, which nobody read.

## 2. The test plan
1. If it is missing, create `waves/<N>/FEEDBACK.md`, with its title only (`# Wave <N>: feedback`).
2. Put the **How to test by hand** of the tickets together in one walk, on a phone's size and on a desktop: numbered steps, each
   with what he should see, and the dead ends of the cut, so that he does not report them. Keep it in `.logs/qa-<N>.md` for `/pr`.
3. End with `pnpm install`, the command that starts the app, then the steps. He types them on his machine, and the box wrote those
   tickets: keep to the `pnpm` scripts of `package.json`, and show any other command apart, as one to read first. Then this
   reminder: **"Note what you see as you go: tell me here, or write one line each in `waves/<N>/FEEDBACK.md`. Then `/qa <N>`
   again; if all is good, `/pr <N>`."**

## 3. His feedback
Having nothing to report is a normal outcome: never suggest a line.

1. Follow [`../wave/feedback.md`](../wave/feedback.md), with one more possible answer, **fixed here**: a small defect of this part, whose fix
   asks for no new choice. What blocks the part is fixed here too, or the part waits. The rest is a ticket.
2. On his go, fix each one on `qa/<N>-<name>`, with its test, in a commit of its own, and write `→ fixed in this part` under its line.
   Commit the file and the tickets too. The loop sees these tickets once the part is merged.
3. End with what to try again, and only that, then `/qa <N>` or `/pr <N>`.
