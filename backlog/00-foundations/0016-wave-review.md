---
id: "0016"
title: "The wave review: report, demo, owner feedback"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0014"]
decisions: []
---

## Context
ADR 0009: the owner reviews once per wave, through a demo, a summary and the reviewers' remarks, not per ticket. The
loop has no human in its sessions, so what the owner needs at the end of a wave must be written down, and what he
answers must come back as work the loop can pick up. Nothing in the foundations defines either side yet.

## Plan
1. **The wave report**, written by the loop when the wave's last ticket is done (`waves/<N>/REPORT.md`): what the wave
   delivers, in the owner's words (journeys, not files); how to run the demo; the screenshots of each new screen at
   both sizes, from the e2e tests; the findings the authors rejected and why; the decisions taken in the code that a
   reviewer flagged; the dead ends; the cost per ticket (0014's usage log).
2. **The owner's feedback**, in one file per wave (`waves/<N>/FEEDBACK.md`), free form: a bug, a change of mind, a
   question. A session triages it into tickets (`todo` in the wave's epic, or a new epic), pending decisions, or
   answers, and links each line to what it became. The owner accepts those tickets as the fix-up wave.
3. **The merge**: the owner merges `wave/<N>` into `main` once the fix-ups are done; the loop then tags the release
   and opens the next wave's planning.

## Decided with the owner
On 2026-12-28, [ADR 0023](../../docs/adr/0023-wave-review-in-its-pull-request.md): the report is the description of the wave's pull
request, a skill (`/wave`) writes it and sorts the feedback, no screenshot nor tag for now. `pnpm loop` ends with the
commands to type next, as the owner asked not to have to remember them.

## Done when
- A trivial wave produced its report, a planted feedback line became a ticket the loop ran, and the owner merged it.

## Left
The trivial wave itself, once this is on `main`: two runs of the loop, started by the owner. It needs a small ticket, to write with
him: 0037 does not fit, as it is checked with `scripts/loop-trial.sh`, which drives the box from the host.
