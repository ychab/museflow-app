---
id: "0002"
title: "Backend: settings and offline stack for the web client"
epic: 00-foundations
status: done
owner_only: true
depends_on: []
decisions: []
---

## Context
ADR 0006: the app runs on its own origin (`http://127.0.0.1:3000` locally) and calls the API cross-origin. ADR 0005: its
e2e tests run the real stack offline, WireMock in place of Spotify and OpenRouter, Mailpit catching the emails. Built in
the backend, by two issues of the `frontend-web` milestone:
- ychab/museflow#500 (closed 2026-12-12): dev settings for a browser on `127.0.0.1:3000` (CORS origin, Spotify callback);
- ychab/museflow#501 (closed 2026-12-13): the offline stack for the app's e2e tests, Spotify OAuth included
  (`make e2e-up`, e2e stubs, catalog tags seeded by `make e2e-enrich`).

The other issues of the milestone (ychab/museflow#498, #499, #502, #503, #504) change the contract: each lands in the
app through an `api/BACKEND_SHA` bump (ADR 0004). Details: `backlog/backend-requests.md`.

## Done when
- ychab/museflow#500 and #501 are closed, and `api/BACKEND_SHA` points at a commit that holds them.

Done on 2026-12-14: the whole milestone is closed. `api/BACKEND_SHA` does not exist yet; 0007 creates it, pinned at
ychab/museflow@bd431dbe or later.
