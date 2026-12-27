---
id: "0021"
title: "The docs build empties .cache"
epic: 00-foundations
status: review
owner_only: false
depends_on: []
decisions: []
---

## Context
Met by ticket 0009. `make docs-build`, which `make lint` runs, calls `zensical build --clean`: it deletes everything in
`.cache/`, not only its own files. The copy of the backend (`.cache/museflow`) and the report of the last e2e run go with
it. The backend is then downloaded again, and a stack left running by `KEEP_STACK=1` loses the files its containers mount.

## Plan
Give the docs tool a cache folder of its own, or move ours out of `.cache/`.

## Done when
- The copy of the backend and the report of the last e2e run, now in `.e2e/`, are still there after `make lint`.
