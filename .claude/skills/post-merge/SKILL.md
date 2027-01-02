---
name: post-merge
description: Cleans up after the owner merged the pull request of the current branch - back on its base, pulled, the branch deleted. Use when the owner says a pull request is merged.
---

Run `./scripts/post-merge.sh` on the merged branch. It refuses when the pull request is not merged, the tree is not
clean, the branch has a commit the pull request does not, or a ticket or a trial of the loop runs: tell the owner why
rather than forcing it.

Then:

- Except for a wave or a part of one (`qa/<N>-…`), whose tickets are already `done`, the merged ticket is still in `review`: the first commit of the next ticket sets it to `done`, in its file and in
  `STATUS.md`.
- After a part, the script also brings `main` into `wave/<N>`. On `CONFLICT`, likely in `STATUS.md`, which each ticket changes, do it
  yourself: read the wave as [`/wave`](../wave/SKILL.md) says before a checkout, `git switch wave/<N>`, `git merge main -m "Merge main into wave/<N>"`, solve it, `pnpm check`,
  commit, `git switch main`. Until then, no `pnpm loop`: say so.
- After a part, the next step is the owner's: `pnpm loop all`, or `/wave <N>` if no ticket of the wave is left.
- Otherwise, tell the owner the next ticket, from `STATUS.md`, and wait for his go. Change no file on the base.
