---
epic: 02-account
title: The account
status: planned
wave: null
---

## Goal
The user manages their account from the app: their language, their password (change it, or reset a forgotten one by
an email link), their email (change it by a link sent to the new address), their Spotify connection, and the deletion
of the account.

## Scope
- In: `PUT /users/me/password`, `POST /users/password/reset` and its `/password/reset/confirm` page,
  `POST /users/me/email` and its `/email/confirm` page, the account's locale (ychab/museflow#504), the connected
  providers (ychab/museflow#502), `DELETE /users/me`.
- In: the page "Your data", `/privacy` (ticket 0044), needed before the family gets in (ychab/museflow-infra#7).
- In: the deletion screen links to that page, repeats what stays on Spotify, and clears the browser's storage; the page then names
  the screen.
- Out: the list of sessions and logging the other devices out, disconnecting a provider (not in the API yet).

## Open UX questions, for the owner with the wireframes
- The account's language (emails, LLM prose: ADR 0013) and the app's language: how do they stay in step when the user
  changes one of them?

## Wireframes
To come (ADR 0011). The page "Your data" is drawn, its layout accepted, its text to write again (ticket 0044): page "0044 : Vos données" of the
[canvas](https://claude.ai/artifact/S6ND8E2NeXi3DBQQT2WqSU).

## Done when
- To be written with the wireframes.
