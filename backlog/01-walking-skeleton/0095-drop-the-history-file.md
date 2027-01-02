---
id: "0095"
title: "Drop the history file, and check it before sending"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0050"]
decisions: []
---

## Context
Asked by the owner while testing the first part of wave 1 (2027-01-02). The dashed card of `/import` looks like a place to drop a
file, but takes none. And a file leaves as soon as it is chosen: the user has no time to see that it is the wrong one.

His choice wins over the wireframes of 0050 (`D-Importer`, `V1-ImporterBureau`), which draw neither the cross nor the button.

## Plan
1. The card takes a file dropped on it, and shows that it will while one is held over it. A file dropped beside the card does not
   make the browser leave the app. Several files at once: refused, with why. Pressing the card still opens the browser's own choice:
   the only way on a phone or with a keyboard.
2. A chosen or dropped file waits: its name, its size, a cross that removes it, and a button that sends it. Nothing leaves before.
3. The cross brings the empty card back, ready for another file, with the focus on it. Its name for a screen reader says what it
   removes.
4. A file that can be refused without sending it (not a ZIP, over 100 MB) says so at once, with the cross and "Choose another
   file", and no button to send it. So does a file the API refused.
5. Once the sending has begun, no cross: leaving the screen asks first, as today.
6. The texts in the three languages, `docs/product/import.md` and the rows of `docs/product/try-it.md`.

## Done when
- An e2e test drops the fictional history, sends it, and lands on Discover.
- Unit tests: nothing is sent before the button; the cross, then another file; a wrong file dropped; several files dropped.
- The whole screen works with the keyboard alone.
