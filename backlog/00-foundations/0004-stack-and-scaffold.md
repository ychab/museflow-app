---
id: "0004"
title: "Stack ADR and scaffold"
epic: 00-foundations
status: review
owner_only: false
depends_on: []
decisions: []
---

## Context
ADR 0008: the stack is the agent's decision, written as an ADR a backend developer can follow. Constraints: wrappable
as a mobile app (ADR 0002), i18n (ADR 0013), a client generated from OpenAPI (ADR 0004), static hosting with a strict
CSP (ADR 0006), strong typing as the agents' guard rail.

## Plan
1. ADR: the stack, each choice with its reason and its backend analogy.
2. Scaffold the app: package manager, build, TypeScript strict, an empty shell rendering one translated text in both
   languages.
3. A `Makefile` with the owner's habits: `make install`, `make run`, `make lint`, `make test`.

## Done when
- `make install && make run` serves the shell; the ADR is accepted by the owner.
