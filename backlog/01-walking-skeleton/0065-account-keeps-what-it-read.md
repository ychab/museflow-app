---
id: "0065"
title: "The Account keeps the email it has read"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: []
decisions: []
---

## Context
Met by the review of 0047. When a later reading of the account fails (the window gets the focus back offline), the Account
shows the error in place of the email it has already read. `/budget` keeps what it shows in that case.

## Plan
1. `features/account/AccountScreen.tsx` shows `ui/LoadError` only when there is nothing to show.

## Done when
- A unit test: a later reading that fails leaves the email there.
