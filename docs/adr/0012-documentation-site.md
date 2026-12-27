---
title: "0012. A documentation site that teaches the frontend"
---

- **Status:** Accepted
- **Date:** 2026-12-03
- **Decided by:** owner

## Context
The owner wants to understand the main frontend concepts from the result, without learning the technologies. The
project is also a showcase of building an app from scratch with autonomous agents, as the backend's
`docs/technical/ai-assisted-development.md` is for its own history.

## Decision
A documentation site, published on GitHub Pages, with four sections:
- **Product**: the journeys, the UX choices, what each wave delivered.
- **Technical**: the architecture and the ADRs.
- **Concepts**: the frontend explained to a Python backend developer, with the analogy to his world where one exists
  (components, state, routing, rendering, the browser's security model).
- **Method**: the agent loop, its gates and reviewers, what worked and what did not, with measures.

A ticket is done only with its docs up to date; a documentation reviewer checks it.

## Alternatives
- **Markdown files read on GitHub**: no site to build, but a weaker showcase (no search, no navigation).
- **README and ADRs only**: fastest, but the owner would not learn the concepts.

## Consequences
Every ticket that introduces a concept writes its page; the site builds in strict mode in the gates.
