---
title: "0001. Record architecture decisions"
---

- **Status:** Accepted
- **Date:** 2026-12-03
- **Decided by:** owner

## Context
The app is built by autonomous agents, one fresh session per ticket. A session knows nothing of the discussions that
led to a choice; left alone, it reopens settled questions or contradicts an earlier ticket. The owner, a backend
developer, also wants to learn the frontend from the reasons behind each choice.

## Decision
Every structural decision is an ADR in `docs/adr/`, numbered, following `TEMPLATE.md`. Accepted ADRs are immutable
apart from their status; a change of mind is a new ADR that supersedes the old one. `AGENTS.md` rules point to their
ADR. The ADRs are part of the documentation site (ADR 0012).

## Alternatives
- **Decisions in a single living document** (as `docs/technical/api-and-workers.md` in the backend): readable, but its
  history is only in git, and an agent cannot tell a settled point from a draft.
- **No written decisions**: the cost is paid by every session that rediscovers them.

## Consequences
A decision costs a short file. Agents have a stable reference, and the docs a "why" for every structural choice.
