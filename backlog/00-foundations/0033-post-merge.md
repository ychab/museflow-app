---
id: "0033"
title: "Clean up after a merge"
epic: 00-foundations
status: review
owner_only: false
depends_on: []
decisions: []
---

## Context
The owner merges each pull request, then the branches pile up. The backend has a `post-merge` skill for this. Here there
are no issues to close, and GitHub deletes the remote branch itself (the repository setting "delete head branches",
turned on 2026-12-27 at the owner's request).

## Plan
1. `scripts/post-merge.sh`: back on the base, up to date, the merged branch deleted. The loop can call it (0014).
2. A `/post-merge` skill that runs it, then handles the ticket's status.

## Done when
- After a merge, one command leaves the clone on an up-to-date base, without the merged branch.
- It refuses, and deletes nothing, when the pull request is not merged, the tree is dirty, or the branch holds a commit
  that the pull request does not.
