---
title: "Method"
---

The app is built by AI agents, under written rules, automated checks and reviewers. The owner decides the product and the
architecture ([ADR 0008](../adr/0008-decision-rights.md)); the agents decide the rest and write it down.

**Today:** the foundations are built with the owner in the session. [The loop](../concepts/loop.md) that works alone comes at their end:

- it takes one ticket at a time from a backlog kept in the repository, named by the owner or the next one that is ready
  ([ADR 0009](../adr/0009-autonomous-loop-workflow.md), [ADR 0024](../adr/0024-loop-ready-tickets-under-a-cap.md));
- it runs in [a box of its own](../concepts/loop-box.md), a small virtual machine
  ([ADR 0021](../adr/0021-loop-micro-vm.md));
- it stops and asks when a decision belongs to the owner.

What worked and what did not, with measures, is written here as the loop runs.

| Ticket | Kind | Time | Weighted tokens | Of which reviewers |
|---|---|---|---|---|
| 0034 | one test added, a kill in the middle | 11 min | 0.42 M | 0.19 M: they ran twice by mistake, corrected since |
| 0020 | a banner when the device is offline | 12 min | 0.65 M | 0.31 M |
| 0039 | a fix from the owner's tests: a screen that cannot load | 19 min | 0.95 M | 0.48 M |

The reviewers take about half of the weighted tokens of a ticket, and more of its price, as they run on a dearer model
([what a ticket used](../concepts/loop.md#what-it-used)).

## The first wave
Wave 0 was a trial of [the wave review](../adr/0023-wave-review-in-its-pull-request.md): two tickets, from the report in
the pull request to the merge.

**What worked:** the loop took both tickets to their wave alone, and the line written after the tests became a ticket it
ran.

**What did not:**

- the loop offered a ready ticket that was not part of the wave;
- the step for the owner's tests only knew `pnpm qa`, when one fix needed the built app;
- `gh pr edit` failed on the pull request, and the REST API had to be used instead;
- the review stayed silent for about ten minutes, and the owner thought the loop was stuck;
- the owner had nothing to report: the line of feedback was suggested by the agent.
