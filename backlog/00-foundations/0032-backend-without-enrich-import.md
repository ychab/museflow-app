---
id: "0032"
title: Backend without enrich import
epic: 00-foundations
status: todo
owner_only: false
depends_on: []
decisions: []
---

## Context
ychab/museflow#477 (main at `8c302fc9`) removed `museflow enrich import` and its YAML fixture. `make e2e-enrich`, a target
of the backend, keeps its name and now writes the tags in SQL. `api/BACKEND_SHA` still names a commit that has the YAML
version.

## Plan
1. Move `api/BACKEND_SHA` to a commit that has `8c302fc9`, then `pnpm api:sync`.
2. `backlog/backend-requests.md` (two mentions of `enrich import`) and `0008-e2e-harness.md` (the YAML fixture) follow.
3. Check that the track IDs of the fictional history still get their tags.

## Done when
- `pnpm check` and `pnpm test` pass at the new commit.
- No text describes `enrich import` or its YAML as existing.
