---
id: "0008"
title: "E2E harness on the real stack"
epic: 00-foundations
status: todo
owner_only: false
depends_on: ["0002", "0007"]
decisions: []
---

## Context
ADR 0005: e2e tests in a real browser against the MuseFlow stack at the pinned SHA, WireMock in place of Spotify and
OpenRouter, Mailpit catching the emails, desktop and mobile sizes, coverage merged with the unit tests.

## Plan
1. `make e2e`: start the backend's e2e profile at `api/BACKEND_SHA`, the app, run the browser tests, stop it all.
2. Coverage of the app's code during the e2e runs, merged into the unit report; the 100% gate on the merge.
3. A test helper that reads the last email sent to an address in Mailpit and returns its link, and one that seeds the
   catalog's tags with the backend CLI `museflow enrich import` (a YAML fixture: no LLM, no cost), as the backend
   advises (`backlog/backend-requests.md`, entry 4).
4. A first test: the shell loads at both sizes.

## Done when
- `make test` runs unit and e2e tests and reports one merged coverage.
