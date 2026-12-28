# Backlog

Epics and tickets, versioned with the code (ADR 0009). The loop reads them; the owner writes or accepts them.

```
backlog/<NN-epic>/EPIC.md            the epic
backlog/<NN-epic>/<NNNN>-<slug>.md   a ticket; NNNN is unique across the whole backlog
```

## Epic: `EPIC.md`

```markdown
---
epic: 01-walking-skeleton
title: Walking skeleton of the whole journey
status: planned | accepted | running | done
wave: 1
---

## Goal
What the user can do at the end, in one paragraph.

## Scope
In, and out, as short lists.

## Wireframes
Links to the accepted wireframes (ADR 0011).

## Done when
The demo the owner runs at the QA.
```

An epic moves to `accepted` when the owner accepts it, its wireframes and its tickets: only then does the loop pick
its tickets. It stays so, or `running`, while the owner tests its wave: the fix-ups are tickets of the same epic (ADR 0023).

## Ticket

```markdown
---
id: "0042"
title: Import the streaming history
epic: 01-walking-skeleton
status: todo | in_progress | review | blocked | done
owner_only: false
depends_on: ["0041"]
decisions: []
---

## Context
Why, for whom, the API routes and ADRs it relies on.

## Plan
The steps, short.

## Done when
- Observable outcomes, each one checkable.
```

- **`status`**: `todo` → `in_progress` → `review` → `done`. `blocked` while a decision in `decisions:` is pending or
  a dependency is not `done`; it goes back to `todo` when both clear.
- **`owner_only: true`**: a ticket the loop never picks: the owner does it, or does it with an agent in an
  interactive session (a backend change, a validation).
- **`depends_on`**: the tickets that must be `done` first. The loop runs in parallel only tickets whose dependencies
  are all done.
- A ticket fits one session: one screen, one flow, one pattern. A ticket that grows splits, its new part a `todo`
  ticket of the same epic.
- A gap met outside the ticket's scope is written as a new `todo` ticket, never fixed on the side.
- A ticket that stops under the Dead End Protocol gets a `## Dead end` section and the status `blocked`.
