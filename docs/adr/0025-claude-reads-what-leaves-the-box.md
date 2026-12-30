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
- **Claude reads them, at each `/wave`,** to look for malicious code: from `main`, before any checkout of the wave, and again when the
  wave moved since. It stops and warns the owner at anything it cannot explain.
- **`/wave <N> read` does the read alone,** for the owner who must check the wave out, to unblock a ticket.
- **The list covers what may run:** everything but `src/`, the pages and images of `docs/`, the backlog, the decisions and the
  feedback. The rest of `docs/` is in it: the site would run an `.mdx` file.

## Alternatives
- **The owner reads:** the safest when done with care, and it was not done.
- **A script that looks for dangerous patterns:** easy to get around, and one more thing to maintain.
- **The reviewers of the loop alone:** they run in the box, which is what is not trusted.

## Consequences
- **Accepted risk:** a read by Claude is less safe than one by an attentive human. The code it reads may be written to mislead it, and
  it can miss what is well hidden. It is better than a step that is skipped.
- The read relies on the owner asking for it: a `git switch` typed without it runs unread files. The loop says so when he has to.
- `src/` is not part of this read: it runs in his browser, and in the tests if he runs them. The reviewers read it, in the box.
- Each read is paid from the quota.
