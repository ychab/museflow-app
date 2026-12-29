---
id: "0040"
title: "The loop runs tickets in parallel"
epic: 99-later
status: todo
owner_only: true
depends_on: ["0036"]
decisions: []
---

## Context
Cut from 0036 on 2026-12-29 by the owner: one ticket after the other first. His subscription's limit caps what parallel
tickets would bring.

## Plan
1. Parallel tickets in worktrees. The e2e stack is one for all of them (one compose project, port 3000): their runs queue on a
   lock, chosen by the owner on 2026-12-27.
2. A merge conflict gets its own session.

## Done when
- The loop ran two tickets at the same time and merged both into their wave.
