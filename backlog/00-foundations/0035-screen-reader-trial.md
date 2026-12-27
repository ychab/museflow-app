---
id: "0035"
title: "A trial with a screen reader"
epic: 00-foundations
status: todo
owner_only: true
depends_on: ["0028"]
decisions: []
---

## Context
Point 3 of ticket 0028, not done: on 2026-12-27 the owner tried Orca, which did not work on their machine. A doubt of
ticket 0024 on `ui/PendingButton` stays open: "One moment…" may not be announced from inside a button, and `disabled` may
drop the focus.

## Plan
1. Make a screen reader usable, on this machine or on another device.
2. The steps of `docs/concepts/accessibility.md`, the button that waits first.

## Done when
- The owner heard, or did not hear, "One moment…", and knows where the focus goes. What is wrong is a ticket.
