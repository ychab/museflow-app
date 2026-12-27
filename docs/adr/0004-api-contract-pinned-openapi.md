---
title: "0004. The API contract is the backend's versioned OpenAPI, at a pinned commit"
---

- **Status:** Accepted
- **Date:** 2026-12-04
- **Decided by:** owner

## Context
The MuseFlow API is still being built (epic ychab/museflow#271). The backend versions its schema in `openapi.json`
(ychab/museflow@b808090f): `make openapi` writes it, a pre-commit hook regenerates it, and a test fails while it is
stale. The owner works on the backend in parallel: the app's loop must not follow his work in progress, and
hand-written API types would drift from the real API unnoticed.

## Decision
- The app records the backend commit it targets (`api/BACKEND_SHA`) and fetches `openapi.json` from GitHub at that
  commit. The typed API client is **generated** from it; no API type is written by hand.
- Only a commit pushed to GitHub can be pinned: the owner's local work never reaches the app.
- Moving to a newer backend is a deliberate change: bump the SHA, regenerate, and let the type checker and the tests
  show what broke. A bump that breaks something is a ticket of its own ("sync API").
- The same SHA starts the backend stack of the e2e tests (ADR 0005).

## Alternatives
- **Generate the schema from a clone of the backend**: the app's build would need Python and `uv`.
- **Read it from a running backend**: simplest, but the contract becomes whatever runs on the laptop, including the
  owner's uncommitted work: not reproducible.

## Consequences
- The app always builds against a known API; a backend change never breaks the loop by surprise.
- Using an endpoint not yet on the pinned commit means bumping the SHA first, once the backend pushed it.
