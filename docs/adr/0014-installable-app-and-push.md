---
title: "0014. An installable app, with push notifications when a job ends"
---

- **Status:** Accepted
- **Date:** 2026-12-14
- **Decided by:** owner

## Context
The journey's long steps (history import, taste profile build, a playlist) are background jobs that can take minutes.
The app does not try to hold the user's attention meanwhile: it says "go on with your day, we will tell you when it
is ready" (ticket 0003). Telling means reaching a closed app. The API sends no message when a job ends, and its emails
cover the account only. Most use is on a phone (ticket 0003), a share of it on iPhones.

## Decision
- The app is a **Progressive Web App**: a manifest and a service worker make it installable on the home screen, with
  its own icon and no browser bar.
- When a job ends (done or failed), the user gets a **Web Push notification**, sent by the backend
  (`backlog/backend-requests.md`, entry 19). Its text is written by the app's service worker, in the app's language;
  the push carries the job's kind, ID and status only.
- The app asks for the permission at the moment it makes sense, when the user starts a long job ("tell me when it is
  ready?"), never at the first visit.
- On an iPhone, push works only once the app is on the home screen (iOS 16.4 and later): the onboarding shows how to
  add it, as a step of its "next step" card.
- Inside the open app, a job's end shows as a badge on its tab and on the home card, push or not.
- No email when a job ends.

## Alternatives
- **In-app only:** no backend change, but nobody is told; the user must think of coming back.
- **An email when a job ends:** works everywhere with what the backend has, but goes unread among other emails.
- **A native app first:** push without the home screen step on iPhone, but a second client to build before the web
  one is done (ADR 0002: web first).

## Consequences
The service worker is part of the app from wave 1 and is covered by the tests like any other code; the CSP (ADR 0006)
allows it (`worker-src 'self'`, the manifest from the app's origin). A user who refuses the permission, or an iPhone
without the app on its home screen, falls back to the in-app badge. The infrastructure serves every later notification
(a playlist ready, a budget reached) at the cost of a message, and the native apps add FCM and APNs as other channels
of the same registry.
