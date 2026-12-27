---
title: "0003. French and English from day one"
---

- **Status:** Superseded by [0013](0013-three-languages-from-day-one.md)
- **Date:** 2026-12-03
- **Decided by:** owner

## Context
The first users speak French; the repository is a public showcase in English. Adding translations to an app written
with hard-coded text means touching every screen.

## Decision
- The UI is available in **French and English**. Every user-facing string goes through translation files; no text is
  written in a component.
- A test fails when a key exists in one language and not in the other.
- The language follows the browser, and the user can switch it.

- The account holds the user's language (`fr` or `en`), sent at registration from the app's language and changeable
  in the settings: the API writes its emails and the prose of its LLM (taste profile, playlist reasoning) in it
  (owner decision of 2026-12-11, `backlog/backend-requests.md` entry 7). How the app's language and the account's
  stay in step is a UX rule, settled with the account epic's wireframes.

## Alternatives
- **English only, i18n ready**: one translation file, French added later at little cost. Turned down: the first users
  need French now.
- **French only, hard-coded**: fastest, but a rewrite of every screen the day the showcase needs English.

## Consequences
Every ticket that adds text adds it in both languages. Dates, numbers and durations are formatted per language.
Error messages from the API (problem details, in English) are mapped to translated messages by their `code` (the
`ProblemCode` enum of the schema, ychab/museflow#498), never shown raw.
