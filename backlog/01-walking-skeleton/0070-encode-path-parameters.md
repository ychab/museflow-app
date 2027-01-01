---
id: "0070"
title: "Encode what the generated client puts in a path"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0053"]
decisions: []
---

## Context
The generated client writes a path parameter as it is. The names the app sends are restricted by the API
(`^[A-Za-z0-9_-]{1,64}$` for a profile), so nothing is wrong today: this keeps it so if the API changes (ADR 0006).

## Plan
1. The option of orval that encodes the path parameters (`urlEncodeParameters`, in `orval.config.ts`), then `pnpm api:sync`.

## Done when
- A unit test: a name with a `/` or a `?` stays one segment of the path.
