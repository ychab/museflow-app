---
id: "0018"
title: "A push when a job ends"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0052", "0054", "0060", "0061"]
decisions: []
---

## Context
ADR 0014: the app is a PWA and tells the user by Web Push when a long job ends. The contract is in
`backlog/backend-requests.md`, entry 19. The backend shipped it on 2026-12-25 (ychab/museflow#623 and
ychab/museflow#535). Without the permission, a job's end shows in the app only (badge and home card), which this ticket keeps.
The installable app is ticket 0061. The trial on real phones is ticket 0063, as it needs HTTPS (the owner, 2027-01-01).

Wireframe: [`V1-Prevenir`](wireframes/V1-Prevenir.dc.html), at the address `/notifications`; the line
"Notifications" of [`D-Compte`](wireframes/D-Compte.dc.html).

Browser limits that shape the plan:
- A service worker cannot read `localStorage`, where the refresh token lives (ADR 0007): only the open app calls
  the API.
- `pushsubscriptionchange` does not exist in Safari on iOS and is partial in Firefox: never rely on it.
- `subscribe()` with another VAPID key than the existing subscription's fails: unsubscribe first.

## Plan
1. The permission asked when the user starts a long job, then `PUT /users/me/push-subscription`. Push not configured on the API: the
   app never offers it. Refused once: never asked again, the Account says how to change it.
2. The browser's subscription sent again after each login and each time the app opens, without asking again, only for an account
   that accepted on this device. If the browser lost it and wants a new tap, the app offers it again.
3. Turning notifications off in the Account calls `DELETE /users/me/push-subscription`, and the next opening does not undo it. A
   logout needs no call of its own: the subscription goes with the session.
4. The service worker shows the notification from `{kind, job_id, status}`, in the app's language, which the app copies to
   IndexedDB. A tap opens the app on the job: it reads `GET /jobs/{job_id}`, then goes to the right screen (the playlist, the
   profile, or the error).
5. E2E, in two halves, as a real browser never gives a WireMock endpoint: with the browser's subscription replaced by a WireMock
   endpoint and valid test keys, a finished job sends a push to WireMock; a synthetic `push` event makes the service worker show the
   notification, and a tap opens the right screen.

## Done when
- The e2e tests of step 5 are green.
- Without the permission, the badge and the card still tell that a job ended.
- After a logout, the browser has no subscription left on the API; after a new login, it has one again without a new prompt.
