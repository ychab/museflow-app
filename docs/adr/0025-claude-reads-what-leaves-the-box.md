---
title: "0025. Claude reads what leaves the box, at each /wave"
---

- **Status:** Accepted, amended by [0028](0028-wave-merged-in-parts.md) (`/qa` reads too)
- **Date:** 2026-12-30
- **Decided by:** owner

## Context
[ADR 0021](0021-loop-micro-vm.md) says that what the box writes is not safe outside of it, and asks to read that diff first. The loop
listed the files, and [`/wave`](0023-wave-review-in-its-pull-request.md) waited for the owner to read them. The owner does not read
them: the step was skipped.

## Decision
- **Claude reads the whole diff of the wave, at each `/wave`,** `src/` included, to look for malicious code: from `main`, before any
  checkout of the wave, and again when the wave moved since. It stops and warns the owner at anything suspect.
- **A ticket clears nothing.** A new network call, dependency, hook, permission, link, executable file or weaker gate, a read of
  secrets, and what could not be read, are put to the owner: one question for the wave, in plain words, with whether the ticket on
  `main` foresaw each point. The box writes tickets, so one that explains its own code proves nothing.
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
- The owner answers a question at each wave that holds one of these points, without reading code.
- **Accepted risk:** no read is complete. What this one misses is left to the box, the real barrier while the branch stays in it, and
  a new gap of the read is written here rather than answered with one more rule, unless it is serious.
- Each read is paid from the quota, more of it as the wave grows.
