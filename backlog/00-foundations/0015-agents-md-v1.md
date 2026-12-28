---
id: "0015"
title: "AGENTS.md v1"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0009", "0014"]
decisions: []
---

## Context
`AGENTS.md` v0 holds the workflow only. After the canonical feature, the stack's rules are known.

## Plan
1. Add the stack, the commands, the layering, naming and style, each rule pointing to its ADR or to a canonical file,
   short as the backend's (rules a tool enforces are left to the tool).
2. A `tests/AGENTS.md` if the testing rules grow past a short section.

## Done when
- The owner reviewed it; every rule points to an ADR, a canonical file or a tool.
