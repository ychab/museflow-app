---
id: "0011"
title: "Documentation site"
epic: 00-foundations
status: todo
owner_only: false
depends_on: ["0004"]
decisions: []
---

## Context
ADR 0012: Product, Technical (with the ADRs), Concepts, Method; strict build in the gates; published on GitHub Pages.

## Plan
1. The site with its four sections; the ADRs included as they are.
2. `make docs-serve`, `make docs-build` (strict), in `make lint`.
3. A first Concepts page: how a single-page app works, for a backend developer.

## Done when
- `make docs-build` passes; a broken link fails it.
