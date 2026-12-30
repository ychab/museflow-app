---
id: "0043"
title: "Title of a bug in a screen"
epic: 00-foundations
status: review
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

## Review
Base `origin/wave/0`. No BLOCKER. No finding needs a decision of the owner: the title is the one he agreed to.

| Reviewer | Verdict | Findings | Fixed |
|----------|---------|----------|-------|
| docs | changes needed | 1 WARNING | 1 |
| test | pass | 2 INFO | 2 |
| architecture | pass | 1 INFO | 1 |
| security | pass | none | - |
| ux | pass | none | - |

- WARNING, `docs/product/try-it.md`: no line to see the new title by hand. Added, and tried in Chromium on `pnpm dev`.
- INFO, `tests/unit/screenError.test.tsx`: the name did not say the screen stopped working. Renamed.
- INFO, same file: "Try again" was not checked on a screen that breaks. Asserted.
- INFO, `src/ui/ScreenError.tsx`: the comment cited ADR 0015 for a screen that breaks, which the ADR does not name. The
  citation now covers only the screen that cannot load.

Rejected findings: none. The architecture reviewer also offered a row in ADR 0015 for a screen that breaks: the comment was
corrected instead, the other fix it gave, and the ADR is left as it is.
