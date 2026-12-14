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

What the backend's `.claude/` (ychab/museflow@bd431dbe) proved, to reuse:
- **Routing by rule, not judgement:** a script maps the changed paths to the reviewers (`pre-pr/scripts/route.sh`),
  so the same diff always calls the same reviewers, and one whose concern a file cannot touch is set aside, named.
- **Fresh eyes:** a reviewer gets the base, its files and the ticket's intent in two sentences, nothing else. Read-only
  tools (`disallowedTools: Edit, Write`).
- **A terse report:** first line the verdict and totals, then one line per finding (`[SEVERITY] file:line — problem —
  rule — fix`); "no finding" is valid, never invented. A "known exceptions" list cuts the repeat false positives.
- **A stronger model reviews:** each reviewer names its model in its frontmatter (`model: opus`), while the loop runs
  the author on a cheaper one; the usage log (0014) says whether it pays, as the backend is measuring.
- **The author triages:** fix every BLOCKER and WARNING, an INFO when cheap, and a finding judged wrong is answered
  with the rule that contradicts it.

What differs here: no human in the session. A finding the author rejects goes into the wave report (0016) for the
owner, rather than to a user in the conversation.

## Done when
- Each reviewer finds a planted flaw of its kind in a test diff.
