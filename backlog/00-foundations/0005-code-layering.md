---
id: "0005"
title: "Code layering ADR and enforced boundaries"
epic: 00-foundations
status: todo
owner_only: false
depends_on: ["0004"]
decisions: []
---

## Context
The backend's layering is enforced by import-linter, not by review. The app needs the same: an agent must not be able
to call the API from a button.

## Plan
1. ADR: the layers of the app, what each may import, the backend analogy (domain, application, infrastructure).
2. Lint rules that fail on a forbidden import, run in `make lint`.

## Done when
- A deliberate forbidden import fails `make lint`; the ADR is accepted.
