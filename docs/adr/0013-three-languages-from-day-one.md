---
title: "0013. French, English and Spanish from day one"
---

- **Status:** Accepted
- **Date:** 2026-12-14
- **Decided by:** owner
- **Supersedes:** [0003](0003-french-and-english-from-day-one.md)

## Context
ADR 0003 set a French and English UI, and the account's language for the API's emails and LLM prose. The backend
then added Spanish to the account's `Locale` (`en`, `fr`, `es`, ychab/museflow@959f19be). An app that offers fewer
languages than the account would need two lists of languages, and a Spanish speaker would get Spanish emails from an
app they cannot read.

## Decision
- The UI is available in **French, English and Spanish**. Every user-facing string goes through translation files; no
  text is written in a component.
- A test fails when a key exists in one language and not in the others.
- The language follows the browser, and the user can switch it.
- The account holds the user's language, one value of the schema's `Locale`, sent at registration from the app's
  language and changeable in the settings: the API writes its emails and the prose of its LLM (taste profile,
  playlist reasoning) in it. How the app's language and the account's stay in step is a UX rule, settled with the
  account epic's wireframes.
- The app's languages are exactly the values of `Locale`: a test fails when the schema gains one the app lacks.

## Alternatives
- **French and English in the app, Spanish for the account only**: one translation file less, but two lists of
  languages and a Spanish account in an app that does not speak it.
- **French and English everywhere, Spanish through the backend's CLI only**: the least work, but the backend's
  Spanish would be wasted.

## Consequences
Every ticket that adds text adds it in the three languages; the agent writes the Spanish and French, the owner spots
what reads wrong at the wave's QA. Dates, numbers and durations are formatted per language. Error messages from the
API (problem details, in English) are mapped to translated messages by their `code` (the `ProblemCode` enum of the
schema), never shown raw.
