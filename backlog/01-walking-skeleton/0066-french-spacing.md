---
id: "0066"
title: "Keep French punctuation on the line of its word"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: []
decisions: []
---

## Context
French puts a space before "?", "!", ":" and ";", and inside « ». `src/i18n/locales/fr.json` uses ordinary spaces there, so a
narrow phone can start a line with a lone "?" or "»" (met in the review of 0049).

## Plan
1. Make those spaces non-breaking, in the whole of `fr.json`.
2. Have the translations test refuse an ordinary space in those places.

## Done when
- A unit test fails when a French text has an ordinary space before "?", "!", ":" or ";", or inside « ».
