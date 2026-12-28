---
title: "Method"
---

The app is built by AI agents, under written rules, automated checks and reviewers. The owner decides the product and the
architecture ([ADR 0008](../adr/0008-decision-rights.md)); the agents decide the rest and write it down.

**Today:** the foundations are built with the owner in the session. [The loop](../concepts/loop.md) that works alone comes at their end:

- it takes one ticket at a time, named by the owner, from a backlog kept in the repository
  ([ADR 0009](../adr/0009-autonomous-loop-workflow.md), [ADR 0022](../adr/0022-loop-one-ticket-at-a-time.md));
- it runs in [a box of its own](../concepts/loop-box.md), a small virtual machine
  ([ADR 0021](../adr/0021-loop-micro-vm.md));
- it stops and asks when a decision belongs to the owner.

What worked and what did not, with measures, is written here as the loop runs.

| Ticket | Kind | Time | Weighted tokens | Of which reviewers |
|---|---|---|---|---|
| 0034 | one test added, a kill in the middle | 11 min | 0.42 M | 0.19 M: they ran twice by mistake, corrected since |

It moved the 5-hour window of a Pro subscription from 8% to 12%, and the week by less than a point.
