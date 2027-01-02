---
id: "0093"
title: "Test and merge a wave in parts"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0016", "0092"]
decisions: []
---

## Context
Asked by the owner on 2027-01-01, during wave 1 ([ADR 0028](../../docs/adr/0028-wave-merged-in-parts.md)): while the loop waits for
the quota, nothing can be tested nor merged, and the end of the wave would bring one very big test.

## Plan
1. `/qa <N>`: the cut, the read, the branch of the part, the steps to test, the feedback.
2. `/pr <N>`: the gates, the report, the pull request.
3. What `/qa` shares with `/wave` moves to two files next to it: the read, and the feedback.
4. `/post-merge` brings `main` back into the wave after a part, without checking it out.
5. `pnpm loop` recalls `/qa` when it waits for the 5 hours, and when tickets are left.

## Done when
- The trial of the loop passes.
- `/post-merge` brings back a part, leaves the wave alone on a conflict, and does nothing more for another branch.
- The owner took a first part of wave 1 to `main` with `/qa 1` and `/pr 1`.
