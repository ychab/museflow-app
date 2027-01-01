---
id: "0061"
title: "MuseFlow on the home screen"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0051"]
decisions: []
---

## Context
ADR 0014: the app installs on the home screen, which an iPhone requires before any notification. First half of the former ticket
0018.

Wireframe: [`V1-IPhone`](wireframes/V1-IPhone.dc.html).

## Plan
1. The manifest, the icons and the service worker, allowed by the Content-Security-Policy (`worker-src 'self'`, the manifest from
   the app's origin).
2. The service worker keeps no answer of the API and no screen: it only makes the app installable, and a new version is served at
   once.
3. On an iPhone where the app is not installed, the step that shows how to add it, offered when the first long job starts. "Later"
   is always possible.
4. The new concept, a service worker, gets its page in `docs/concepts/`.

## Done when
- The browser says that the app can be installed, in an e2e test or by its own check.
- After a new build, a reload shows the new version.
- The tests of the security policy are still green.
