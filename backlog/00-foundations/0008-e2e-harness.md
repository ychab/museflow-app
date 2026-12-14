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
1. `make e2e`: start the backend's e2e stack at `api/BACKEND_SHA` (its `make e2e-up`: API on `127.0.0.1:8010`,
   Mailpit on `8035`, WireMock on `8090`, a compose project of its own), the app on `127.0.0.1:3000`, run the browser
   tests, stop it all (`make e2e-down`).
2. Coverage of the app's code during the e2e runs, merged into the unit report; the 100% gate on the merge.
3. A test helper that reads the last email sent to an address in Mailpit and returns its link, and one that seeds the
   catalog's tags (`make e2e-enrich`, after the history import: a YAML fixture, no LLM, no cost). The fictional
   archive (`e2e/assets/streaming-history.zip`) and the stubs come from the backend at the same SHA; its
   `e2e/journey.py` runs the whole first journey through the API and is the reference the app's journey test follows.
4. A first test: the shell loads at both sizes.

## Done when
- `make test` runs unit and e2e tests and reports one merged coverage.
