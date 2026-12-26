---
id: "0006"
title: "Quality gates"
epic: 00-foundations
status: done
owner_only: false
depends_on: ["0004"]
decisions: []
---

## Context
The gates are what lets the owner trust code he does not read (ADR 0005, ADR 0009).

## Plan
1. Type check (strict), lint and format, run by `make lint` and a pre-commit hook.
2. Unit test runner with branch coverage at 100%, failing below.
3. The i18n test: a key missing in one language fails, and so does a `Locale` value the app lacks (ADR 0013).
   The `Locale` half needs the schema: it lands with ticket 0007.
4. A Claude Code hook that lints each edited file and feeds the errors back, as the backend's Ruff hook.

## Done when
- Each gate fails on a deliberate violation and passes on the shell.
