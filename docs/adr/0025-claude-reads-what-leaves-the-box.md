---
title: "0025. Claude reads what leaves the box, at each /wave"
---

- **Status:** Accepted
- **Date:** 2026-12-30
- **Decided by:** owner

## Context
[ADR 0021](0021-loop-micro-vm.md) says that what the box writes is not safe outside of it, and asks to read that diff first. The loop
listed the files, and [`/wave`](0023-wave-review-in-its-pull-request.md) waited for the owner to read them. The owner does not read
them: the step was skipped.

## Decision
- **Claude reads the whole diff of the wave, at each `/wave`,** `src/` included, to look for malicious code: from `main`, before any
  checkout of the wave, and again when the wave moved since. It stops and warns the owner at anything suspect.
- **What was not read is said:** a part cut short, a file too big or a binary, and the read concludes nothing.
- **What a diff shows badly is listed apart:** a binary, a symbolic link, a file made executable, a new dependency or install script.
- **`/wave <N> read` does the read alone,** for the owner who must check the wave out, to unblock a ticket.

## Alternatives
- **The owner reads:** the safest when done with care, and it was not done.
- **Read only the files that may run,** picked by their names: tried first, and dropped. The reviews found a way around it three
  times: an `.mdx` page that the site runs; instruction files in a skipped folder, and a style that has Tailwind load a script;
  then a style placed in `backlog/` and imported from `src/`, and symbolic links. The last two were argued from the code, not run.
  Each fix added a rule, and none showed that no other way was left.
- **A script that looks for dangerous patterns:** easy to get around, and one more thing to maintain.
- **The reviewers of the loop alone:** they run in the box, which is what is not trusted.

## Consequences
- **Accepted risk:** a read by Claude is less safe than one by an attentive human. The code it reads may be written to mislead it, and
  it can miss what is well hidden. It is better than a step that is skipped.
- The read relies on the owner asking for it: a `git switch` typed without it runs unread files. The loop says so when he has to.
- Each read is paid from the quota, more of it as the wave grows.
