---
id: "0043"
title: "Title of a bug in a screen"
epic: 00-foundations
status: in_progress
owner_only: false
depends_on: ["0039"]
decisions: []
---

## Context
Seen in the review of 0039: a bug in a screen already open shows "This screen did not load", then "Something went wrong on our
side". The title is wrong: the screen had loaded. The owner agreed to another one on 2026-12-30.

## Plan
1. In `src/ui/ScreenError.tsx`, the title "This screen stopped working" for anything but a failed download, in the three
   languages. The text under it and "Try again" stay.
2. A failed download keeps its title.

## Done when
- A screen that throws shows "This screen stopped working"; one that cannot be downloaded still shows "This screen did not load".
