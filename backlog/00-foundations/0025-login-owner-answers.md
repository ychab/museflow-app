---
id: "0025"
title: "The login's two open questions"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0023"]
decisions: ["0001", "0002"]
---

## Context
The reviewers (ticket 0013) met two choices that belong to the owner.

## Plan
Apply the answers (`decisions/answered/`):
1. `account_inactive` ends with "Veuillez contacter l'équipe", and its equivalent in English and Spanish.
2. After a logout, the next login opens Discover: `guards.ts` already does it. Amend ADR 0015, which says otherwise.

## Done when
- The app does what the owner answered, with a test for each, and ADR 0015 says it.
