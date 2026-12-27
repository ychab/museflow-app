---
id: "0022"
title: "Trying the app by hand"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0009", "0021"]
decisions: []
---

## Context
The owner does not read the JavaScript: he judges the app by using it. Until now that took three commands, a variable to
know, and an account to create. The docs also asked for port 8000, which the backend's API uses.

## Plan
1. `make demo`: the offline stack, an account that is ready, the app.
2. The docs on a port of their own, 3002.
3. A page that says what to try. Each ticket that adds a screen adds its lines to it.

## Done when
- `make demo` opens on an app where the printed account logs in, the first time and the next ones.
- `make docs-serve` works while the backend runs.
