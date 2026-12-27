---
id: "0026"
title: "Demo data that stays"
epic: 00-foundations
status: todo
owner_only: false
depends_on: ["0022"]
decisions: []
---

## Context
`make demo` runs on the stack of the e2e tests: `make test`, `make e2e` and `make e2e-down` drop its data. Only the account
comes back by itself. With wave 1, the owner would import a history and build a profile again after each run of the tests. The
stubs make it free, but not painless. Needed before the first screen that creates data.

## Plan
1. A stack of its own for the demo: the backend's Makefile takes its compose command and its ports from the caller. Check
   that it is enough; if not, a request to the backend.
2. Stopping the demo keeps its volumes. `make demo-reset` starts again from nothing. A new `api/BACKEND_SHA` migrates the
   data it finds.
3. The demo and the tests cannot share port 3000: say so clearly when it is taken.

## Done when
- What was created in the demo is still there after `make demo-down`, `make test`, then `make demo`.
- `make demo-reset` gives the account that is ready, and nothing else.
