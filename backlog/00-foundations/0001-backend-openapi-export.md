---
id: "0001"
title: "Backend: version openapi.json"
epic: 00-foundations
status: done
owner_only: true
depends_on: []
decisions: []
---

## Context
ADR 0004: the app generates its API client from the backend's `openapi.json`, fetched from GitHub at a pinned commit.

Done by the owner in the backend: ychab/museflow@b808090f commits the schema, ychab/museflow@03a1cf41 regenerates it in
a pre-commit hook, and a test fails while it is stale (`make openapi`).

## Done when
- `openapi.json` is on `feat/api-workers` on GitHub, kept up to date. ✔
