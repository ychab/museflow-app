---
name: pr
description: Opens the pull request of a part of a wave that the owner tested with /qa. Use when he says that part is good.
argument-hint: "<the number of the wave>"
---

The part is the branch `qa/<N>-…`, `<N>` = `$ARGUMENTS` (ADR 0028), in the main checkout. Without one, there is nothing to open: `/qa <N>` first.
Its cut is `git merge-base qa/<N>-<name> wave/<N>`.

1. **Refuse** while a line of `waves/<N>/FEEDBACK.md` has no arrow, or if he has not said that the part is good: `/qa <N>`.
2. The epic keeps its status, as the wave goes on. `STATUS.md` says which part is on `main`, and what comes next. Commit, with
   `waves/<N>/FEEDBACK.md`, or delete it if it is still empty.
3. If something other than Markdown changed since the cut, run the `review` skill with the cut as its base. What the loop built was
   reviewed there.
4. `pnpm check`, `pnpm build` and `pnpm test`. A red one is fixed first.
5. Write the report in `.logs/qa-<N>-pr.md`, as step 1 of [`/wave`](../wave/SKILL.md) says, over `main...qa/<N>-<name>`, with three changes:
   **How to test by hand** is `.logs/qa-<N>.md`; **Not in this part** lists the tickets left for later and the dead ends;
   **Fixed during the tests** takes the place of "Fixed since your feedback".
6. Show it to him, and ask for his go to push the branch and open its pull request on `main`. Never merge it.
7. End with its link, and what he does next, in this order:
   - merge it once it is green;
   - Ctrl+C in the terminal of the loop if it runs, even if it only waits: `/post-merge` refuses meanwhile;
   - `/post-merge`, with `qa/<N>-<name>` left checked out: it also brings `main` back into `wave/<N>`, with the fixes and the tickets;
   - `pnpm loop all`, if tickets are left.
