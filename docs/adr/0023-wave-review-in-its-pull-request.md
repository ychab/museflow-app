---
title: "0023. A wave is reviewed in its pull request"
---

- **Status:** Accepted, amended by [0025](0025-claude-reads-what-leaves-the-box.md) (the read before the tests) and [0028](0028-wave-merged-in-parts.md) (a wave may reach `main` in parts)
- **Date:** 2026-12-28
- **Decided by:** owner

## Context
[ADR 0009](0009-autonomous-loop-workflow.md) says that the owner reviews once per wave, through a demo and a summary, and does not say
how. Ticket 0016 planned a report written by the loop when the last ticket ends. But the owner starts each ticket
([ADR 0022](0022-loop-one-ticket-at-a-time.md)), so the loop does not know which one is the last, and the tickets already hold most of
the report: the findings, the dead ends, the steps to test. The owner also said that he forgets what he has to do by himself.

## Decision
- **The report is the description of the pull request** `wave/<N>` → `main`, which the protection of `main` requires anyway.
- **A skill, `/wave <N>`, takes the wave to its merge:** the report, the tests, the feedback, the end of the epic. The owner starts it,
  and gives his go before a push and before the feedback becomes tickets.
- **The feedback is a file of the wave**, `waves/<N>/FEEDBACK.md`, where each line says what it became. The owner writes there, or
  tells Claude, who does.
- **The tools remind, the owner does not remember:** `pnpm loop` ends with the next commands to type, down to `/wave <N>`, and so does
  each step of the skill.
- **No status `qa` for an epic:** it stays `accepted` or `running` until its wave is good. The loop takes the tickets of no other, so the
  fix-ups would have been stuck.

## Alternatives
- **A report written by the loop, `waves/<N>/REPORT.md`:** one more step to script and to try, for a copy of what the tickets say.
- **The feedback as comments of the pull request:** out of the repository, where the tickets it becomes are.
- **Screenshots of each new screen:** the owner tries the app itself. A later ticket if he misses them.
- **A tag per wave:** nothing reads one before the first deployment. The merge commit marks the wave.

## Consequences
- No script to maintain, but each `/wave` is a session, paid from the quota.
- The cost per ticket comes from a log kept on the owner's machine only: a report written elsewhere has none.
