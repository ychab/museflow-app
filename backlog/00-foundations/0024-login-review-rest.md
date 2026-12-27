---
id: "0024"
title: "The rest of the login's review"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0023"]
decisions: []
---

## Context
What the reviewers found in the login (ticket 0013) and ticket 0023 left out.

## Plan
1. A button that waits says so, in the three languages: one shared component for the forms, the logout and "send again".
2. "Check your email" has its own URL and survives a reload. The address stays out of the URL.
3. A session the API ended says why in every tab, and each one leads back to its screen. Today, only the tab that met the
   refusal does.
4. The confirmation page never shows "open the link again" while the app opens after a success. Read in the code, not seen.
5. A logout that must first renew an expired token waits for it, up to 15 s if the API is silent. The device must forget the
   session after 5 s in this case too.

## Done when
- Each point is fixed, with a test that fails without it.

## Result
All five fixed. The owner chose the URL `/register/sent` and the text "One moment…" (ADR 0015).
