---
id: "0013"
title: "Reviewer agents"
epic: 00-foundations
status: todo
owner_only: false
depends_on: ["0009"]
decisions: []
---

## Context
ADR 0009: after the gates, reviewers in a fresh context read the ticket's diff: architecture, security, test rigour,
UX and accessibility, documentation. The backend's lesson: a reviewer holds only what tools cannot check, and refers
to `AGENTS.md` instead of copying it.

## Plan
1. One agent per review, each with its checklist of what tools miss, severities (BLOCKER / WARNING / INFO) and a
   verdict.
2. Run them on the canonical login; tune what they miss or over-report.

## Done when
- Each reviewer finds a planted flaw of its kind in a test diff.
