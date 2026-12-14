---
id: "0018"
title: "Installable app and a push when a job ends"
epic: 01-walking-skeleton
status: blocked
owner_only: false
depends_on: ["0008"]
decisions: []
---

## Context
ADR 0014: the app is a PWA and tells the user by Web Push when a long job ends. Blocked until the backend ships
`backlog/backend-requests.md` entry 19 (its issue number goes here) and `api/BACKEND_SHA` holds it. Wave 1 does not
wait for it: without it, a job's end shows in the app only (badge and home card), which this ticket keeps.

## Plan
1. The manifest and the service worker: installable, icons, the CSP allowing them.
2. The permission asked when the user starts a long job; the subscription sent to the API, removed at logout.
3. The service worker shows the notification in the app's language from the job's kind and status; a tap opens the
   job's screen.
4. The onboarding card's step "add MuseFlow to your home screen" on an iPhone not installed.
5. E2E: a job started with the permission granted produces a push sent to a WireMock endpoint.

## Done when
- On the local stack, a finished history import shows a notification on an Android phone and an installed iPhone,
  and the in-app badge without the permission.
