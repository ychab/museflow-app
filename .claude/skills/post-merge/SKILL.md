---
name: post-merge
description: Cleans up after the owner merged the pull request of the current branch - back on its base, pulled, the branch deleted. Use when the owner says a pull request is merged.
---

Run `./scripts/post-merge.sh` on the merged branch. It refuses when the pull request is not merged, the tree is not
clean, the branch has a commit the pull request does not, or a ticket or a trial of the loop runs: tell the owner why
rather than forcing it.

Then:

- Except for a wave, whose tickets are already `done`, the merged ticket is still in `review`: the first commit of the next ticket sets it to `done`, in its file and in
  `STATUS.md`.
- Tell the owner the next ticket, from `STATUS.md`, and wait for his go. Change no file on the base.
