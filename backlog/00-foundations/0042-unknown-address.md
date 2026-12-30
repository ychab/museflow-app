---
id: "0042"
title: "Unknown address"
epic: 00-foundations
status: in_progress
owner_only: false
depends_on: ["0039"]
decisions: []
---

## Context
No screen is planned for an address the app does not know, such as `/nothing-here`: a mistyped or an old link. The router then shows
its own text, in English only. ADR 0015 has no line for it; the owner agreed to this one on 2026-12-30.

## Plan
1. A screen in the three languages: the title "This page does not exist", one sentence, and a link to the home page. Its
   guard already leads a logged-out user to the login.
2. It looks like the screen that cannot load (`src/ui/ScreenError.tsx`), and has the title of its tab.
3. Its line in the table of the errors of ADR 0015, with its entry in the `Amended` line (2026-12-30, by the owner, ticket
   0042), and in `docs/product/try-it.md`.

## Done when
- `/nothing-here` shows that screen, logged in or not, in the language of the app.
- Its link leads to Discover when logged in, to the login otherwise.
