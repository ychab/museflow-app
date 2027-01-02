---
id: "0099"
title: "Issue tracker folder"
epic: 00-foundations
status: todo
owner_only: true
depends_on: ["0097", "0098"]
decisions: []
---

## Context
Asked by the owner on 2027-01-02. The follow-up of the work is spread over the root (`backlog/`, `decisions/`, `waves/`,
`STATUS.md`), and the names mislead: `decisions/` holds questions that are not decided yet, and neither it nor `waves/` says who
writes. The owner wants one local issue tracker, next to `docs/`, which stays as it is, ADRs included.

The layout the owner accepted:

```
issue-tracker/
  epics/<NN-epic>/EPIC.md            was backlog/
  epics/<NN-epic>/<NNNN>-<slug>.md   a ticket, in its epic
  agent-questions/open/              was decisions/pending/: the agent asks, the owner answers
  agent-questions/answered/          was decisions/answered/
  owner-feedback/wave-<N>.md         was waves/<N>/FEEDBACK.md
  backend-requests.md                was backlog/backend-requests.md
  STATUS.md                          was STATUS.md
```

"Wave" stays the word for a batch of tickets, and `wave/<N>` the name of its branch.

## Plan
1. A page under `docs/method/`, which the owner reads before anything moves: the tracker, its match with Jira (epic, story,
   sprint), the life of a ticket, who writes where.
2. An ADR that amends ADR 0009 on the layout. The older ADRs keep their text.
3. Move with `git mv`, then follow the paths and the word "decision" where it means a question: `AGENTS.md`, the READMEs and
   templates, the `decisions:` field of the tickets, the skills, the reviewers, `scripts/loop*`, `.gitattributes`,
   `.oxfmtrc.json`, the comments in `src/`.
4. The guard of `scripts/loop.sh` that refuses what the box changed outside the tickets and the questions must stay as narrow:
   excluding the whole of `issue-tracker/` would let the box rewrite the feedback and the requests.
5. Run `./scripts/loop-trial.sh` and `pnpm box check`.

Not while the loop runs or a wave is open: its branch would still hold the old paths.

## Done when
- The owner read the page and agreed before the move.
- The follow-up of the work lives under `issue-tracker/`, and nothing reads or names the old paths, the older ADRs aside.
- The loop trial and `pnpm check` are green.
