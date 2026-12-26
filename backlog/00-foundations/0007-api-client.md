---
id: "0007"
title: "Generated API client at a pinned backend SHA"
epic: 00-foundations
status: done
owner_only: false
depends_on: ["0001", "0004"]
decisions: []
---

## Context
ADR 0004: `api/BACKEND_SHA` names the backend commit; the client is generated from its `openapi.json`. The first
SHA is the head of the backend's `main` on GitHub when the ticket starts (`feat/api-workers` is merged and gone).

## Plan
1. `make api-sync`: fetch `openapi.json` at the SHA, generate the types and the client, commit both.
2. A gate fails when the generated code does not match the fetched schema.
3. A mocked API for the unit tests, built from the same schema.

## Done when
- Changing `api/BACKEND_SHA` and running `make api-sync` updates the client; a hand edit of generated code fails
  a gate.
