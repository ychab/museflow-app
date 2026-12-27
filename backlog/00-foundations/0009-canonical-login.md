---
id: "0009"
title: "Canonical feature: register by email link, log in, stay logged in, log out"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0003", "0005", "0006", "0008"]
decisions: []
---

## Context
The reference feature every later ticket imitates (EPIC.md): it sets the patterns for a screen, a form, an API call,
errors, translations and tests. ADR 0007 sets the tokens: refresh token in `localStorage`, access token in memory,
one refresh at a time across tabs, a clean logout on an ended session, the email link pages. API:
`POST /users/register` (an email, `202`), `/users/register/confirm` (the link's token and a password, `201` with a
session), `/users/login`, `/users/token/refresh`, `/users/logout`, `GET /users/me`.

## Plan
1. Register (the email, then "check your mailbox"), the `/register/confirm` page (the password), and login, per the
   accepted mockup, in the three languages, with the API's errors translated (400 invalid link, 401, 403, 409, 422, 429
   with its `Retry-After`, 503 email not sent).
2. The token handling: storage, refresh before expiry, the cross-tab lock, logout.
3. E2E: register through the Mailpit link, log out, log in, reload and stay logged in, two tabs refreshing at once
   stay logged in; the token is gone from the address bar after the confirmation page.
4. Docs: the concept pages this feature introduces.

## Done when
- The journeys above pass end to end; coverage at 100%; the owner tried the journeys by hand (`docs/product/try-it.md`; on
  2026-12-27 he chose this over reading the code walk-through, which stays for the agents).
