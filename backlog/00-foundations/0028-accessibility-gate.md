---
id: "0028"
title: "An accessibility check on every screen"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0009"]
decisions: []
---

## Context
The owner asked on 2026-12-27 for an app that blind users, among others, can use. Today: rules in ADR 0015 (Reach), a linter
that reads the code (`jsx-a11y`), and the screens' reviewer. Nothing checks the page as the browser shows it: contrast,
names, order of the headings.

## Plan
1. An automatic check (axe) on each screen of the e2e journeys, light and dark, in `tests/e2e/test.ts` if it can cover every
   test without a line in each. Check the tool against its current documentation first.
2. A page in `docs/concepts/`: what a screen reader does, what the tool cannot see, and how the owner tries one himself.
3. A trial of the login with a real screen reader, by the owner. No tool replaces it. It settles a doubt of ticket 0024 on
   `ui/PendingButton`: "One moment…" may not be announced from inside a button, and `disabled` may drop the focus.

## Done when
- A contrast too low, and a field without its label, each fail `pnpm test:e2e`.
- The page is written, with the steps of the trial.

## Result
Every screen of the journeys is checked, light and dark, and none had a violation. axe accepts a placeholder as the name of
a field and every field of the app has one: a rule of ours refuses a field without its label. The trial with a screen reader
(point 3) was the owner's, with the steps of `docs/concepts/accessibility.md`.
It did not work on their machine: it moved to ticket 0035.
