---
id: "0030"
title: Drop the mockup tools
epic: 00-foundations
status: done
owner_only: true
depends_on: ["0029"]
decisions: []
---

## Context
`backlog/00-foundations/0003-mockup/` holds the working tools of the clickable mockup, not app code. The owner keeps them
for now, not for long: he says when they go. They are the last Python of the repository: no work goes into them. Git keeps their history.

## Plan
Delete the folder and fix what points to it.

## Done when
- The folder is gone and `pnpm check` passes.
