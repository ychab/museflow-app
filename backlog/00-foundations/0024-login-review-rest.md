---
id: "0024"
title: "The rest of the login's review"
epic: 00-foundations
status: todo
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
5. "This account is disabled" says what to do. The owner gives the contact.
6. After a logout, a screen asked for is not opened again after the next login: `guards.ts` chose it for a shared device,
   ADR 0015 says the opposite without an exception. The owner decides.

## Done when
- Points 1 to 4 are fixed, each with a test that fails without it.
- Points 5 and 6 follow the owner's answers.
