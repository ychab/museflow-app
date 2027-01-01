---
id: "0063"
title: "The notifications on real phones"
epic: 99-later
status: todo
owner_only: true
depends_on: ["0018"]
decisions: []
---

## Context
Taken out of 0018 by the owner (2027-01-01): a phone runs no service worker from a plain HTTP address, so this waits for the first
deployment, or a tunnel. The automatic tests of 0018 cover the rest.

## Plan
1. Open the deployed app on an Android phone, and on an iPhone once added to the home screen.
2. Accept the notifications, start an import, lock the phone.
3. Log out, start another job from a computer, then log in again.

## Done when
- Both phones show the notification when the import ends, and a tap opens the right screen.
- After a logout, no notification comes; after a new login, they come back without a new question.
- What is wrong is a ticket.
