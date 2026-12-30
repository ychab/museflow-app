---
title: "0009. The autonomous loop: local backlog, waves, blocking decisions"
---

- **Status:** Accepted, amended by 0018 (the updates of the dependencies), [0022](0022-loop-one-ticket-at-a-time.md) (one ticket per
  launch, the live state), [0023](0023-wave-review-in-its-pull-request.md) (the review of a wave) and
  [0024](0024-loop-ready-tickets-under-a-cap.md) (the ready tickets of a wave, under a cap)
- **Date:** 2026-12-03
- **Decided by:** owner

## Context
The goal is to build the app in "vibe coding" mode, with agents working unattended for hours, while keeping the rigour
of the backend: tests, reviews, written decisions. A Claude subscription has usage limits that stop a session for a
while; the work must resume by itself. Planning always misses some choices: the loop must stop on them without
stopping on everything.

## Decision
**Backlog.** Tickets and epics are Markdown files in `backlog/`, versioned with the code (format in
`backlog/README.md`). A ticket's status changes in the same commit as the code that justifies it. No GitHub issues:
the repository is public, so the backlog is public anyway.

**Waves.** The owner accepts a set of tickets, a wave; the loop runs it; the owner demos and QAs the result. Planning
is never done for the whole product at once.

**The loop.** A script outside Claude picks the next ready ticket and starts **one fresh Claude session per ticket**:
1. implement, following `AGENTS.md`;
2. the deterministic gates: type check, lint and import boundaries, unit tests with coverage, e2e tests;
3. the reviewer agents, each in a fresh context, on the ticket's diff: architecture, security, test rigour, UX and
   accessibility, documentation;
4. fixes, under the Dead End Protocol;
5. merge into the wave branch, status `done`, `STATUS.md` updated.

When the usage limit is reached, the script waits until it resets and resumes; all state lives in files and git, so
a restart picks up where it stopped.

**Parallelism is adaptive**: tickets whose dependencies are done run in parallel, each in its own git worktree, as
long as usage headroom remains; otherwise one at a time.

**Blocking decisions.** An owner decision the ticket did not settle becomes `decisions/pending/<NNNN>-<slug>.md`
(context, options, recommendation). The ticket and its dependants are `blocked`; the loop goes on with the independent
tickets and stops only when none is ready. The owner answers in the file; the loop moves it to `decisions/answered/`
and resumes the ticket.

**Notifications.** A desktop notification when a decision waits, the loop stops, or a wave ends; `STATUS.md` always
says what runs, what waits, and when the loop resumes. Nothing leaves the laptop.

**Git.** One branch per ticket, merged by the loop into `wave/<N>` when green; the owner merges `wave/<N>` into `main`
after the QA.

## Alternatives
- **GitHub issues**: the backend's practice, with automatic PR links, but statuses not atomic with the code and a
  network call per agent action.
- **Stop everything at the first question**: safest, but the loop rarely runs while the owner is away.
- **Provisional choices validated afterwards**: fastest, but architecture decided without the owner, and code piled on
  a choice that may be reverted.
- **One PR per ticket reviewed by the owner**: most rigorous, but the loop waits on the owner at every ticket.
- **Merge straight into `main`**: `main` would hold code the owner has not seen.

## Consequences
- The owner reviews once per wave, through a demo, a summary and the reviewers' remarks, not per ticket.
- The quality rests on the gates and the reviewers: they are built before the first autonomous wave.
- Parallel tickets can conflict at merge time; the loop resolves conflicts in a session of their own.
