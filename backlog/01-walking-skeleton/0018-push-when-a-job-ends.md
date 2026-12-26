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
ADR 0014: the app is a PWA and tells the user by Web Push when a long job ends. The contract is in
`backlog/backend-requests.md`, entry 19. The backend shipped it on 2026-12-25 (ychab/museflow#623 and
ychab/museflow#535): this ticket waits only for its dependencies, and for `api/BACKEND_SHA` at
ychab/museflow@53f3fa97 or later. Without the permission, a job's end shows in the app only (badge and
home card), which this ticket keeps.

Browser limits that shape the plan:
- A service worker cannot read `localStorage`, where the refresh token lives (ADR 0007): only the open app calls
  the API.
- `pushsubscriptionchange` does not exist in Safari on iOS and is partial in Firefox: never rely on it.
- `subscribe()` with another VAPID key than the existing subscription's fails: unsubscribe first.

## Plan
1. The manifest and the service worker: installable, icons, the CSP allowing them.
2. The permission asked when the user starts a long job, then `PUT /users/me/push-subscription`. Push not configured on
   the API: the app never offers it.
3. The browser's subscription sent again after each login and each time the app opens, without asking again, only for
   an account that accepted on this device. If the browser lost it and wants a new tap, the app offers it again.
4. Turning notifications off calls `DELETE /users/me/push-subscription`, and the next opening does not undo it. A logout
   needs no call of its own: the subscription goes with the session.
5. The service worker shows the notification from `{kind, job_id, status}`, in the app's language, which the app copies
   to IndexedDB. A tap opens the app on the job: it reads `GET /jobs/{job_id}`, then goes to the right screen (the
   playlist, the profile, or the error).
6. The onboarding card's step "add MuseFlow to your home screen" on an iPhone not installed.
7. E2E, in two halves, as a real browser never gives a WireMock endpoint: with the browser's subscription replaced by a
   WireMock endpoint and valid test keys, a finished job sends a push to WireMock; a synthetic `push` event makes the
   service worker show the notification, and a tap opens the right screen.

## Done when
- The e2e tests of step 7 are green.
- A finished history import shows a notification on an Android phone and an installed iPhone, and the in-app badge
  without the permission. Checked by the owner, with the app served over HTTPS (a tunnel or a deployment): a phone runs
  no service worker from a plain HTTP address.
- After a logout, the device gets no notification; after a new login, it gets them again without a new prompt.
