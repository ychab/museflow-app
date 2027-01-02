---
title: "Architecture Decision Records"
slug: adr
---

An ADR records one decision: its context, the choice, the alternatives turned down and what follows from it. An
accepted ADR is never edited, apart from its status: changing a decision means a new ADR that supersedes it, so the
history of the reasoning stays readable.

- **Owner decisions** (business, architecture, navigation and UX rules) are accepted by the owner.
- **Agent decisions** (stack, code layering, dependencies) are taken by the agent and written down for the owner to
  read; the owner can still overrule them.

| ADR | Title | Decided by | Status |
|-----|-------|------------|--------|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | owner | Accepted |
| [0002](0002-web-first-mobile-later-one-repo.md) | Web first, mobile later, in one repository | owner | Accepted |
| [0003](0003-french-and-english-from-day-one.md) | French and English from day one | owner | Superseded by 0013 |
| [0004](0004-api-contract-pinned-openapi.md) | The API contract is the backend's versioned OpenAPI, at a pinned commit | owner | Accepted |
| [0005](0005-test-strategy.md) | Test strategy: e2e on the real stack, unit tests on a mocked API, 100% coverage | owner | Accepted |
| [0006](0006-hosting-and-domains.md) | Static hosting, `app.` and `api.` subdomains, a strict CSP | owner | Accepted |
| [0007](0007-authentication-tokens.md) | One authentication for every client; the web stays logged in | owner | Accepted |
| [0008](0008-decision-rights.md) | Decision rights between the owner and the agents | owner | Accepted |
| [0009](0009-autonomous-loop-workflow.md) | The autonomous loop: local backlog, waves, blocking decisions | owner | Accepted, amended by 0018, 0022, 0023, 0024 |
| [0010](0010-loop-sandbox.md) | The loop runs in a dedicated container | owner | Accepted, amended by 0021 |
| [0011](0011-design-validation.md) | Design: a direction first, wireframes per epic, a UX review per ticket | owner | Accepted |
| [0012](0012-documentation-site.md) | A documentation site that teaches the frontend | owner | Accepted |
| [0013](0013-three-languages-from-day-one.md) | French, English and Spanish from day one | owner | Accepted |
| [0014](0014-installable-app-and-push.md) | An installable app, with push notifications when a job ends | owner | Accepted |
| [0015](0015-navigation-and-ux-rules.md) | Five entries everywhere, and one way to show each state | owner | Accepted |
| [0016](0016-stack.md) | The stack: React and TypeScript, built to static files by Vite | agent | Accepted, amended by 0020 (the commands) |
| [0017](0017-code-layering.md) | Six layers, checked on every import | agent | Accepted |
| [0018](0018-dependency-updates.md) | Dependency updates: Renovate merges what the tests can judge | owner | Accepted |
| [0019](0019-documentation-site-starlight.md) | Starlight builds the documentation site: no Python in the repository | owner | Accepted |
| [0020](0020-commands-in-package-json.md) | The commands are the scripts of package.json | agent | Accepted |
| [0021](0021-loop-micro-vm.md) | The loop's box is a micro-VM, with its own Docker | owner | Accepted, amended by 0025 |
| [0022](0022-loop-one-ticket-at-a-time.md) | The loop starts semi-automatic: one ticket per launch | owner | Accepted, amended by 0024, 0025 |
| [0023](0023-wave-review-in-its-pull-request.md) | A wave is reviewed in its pull request | owner | Accepted, amended by 0025, 0028 |
| [0024](0024-loop-ready-tickets-under-a-cap.md) | The loop runs the ready tickets of a wave, under a cap | owner | Accepted, amended by 0026, 0029 |
| [0025](0025-claude-reads-what-leaves-the-box.md) | Claude reads what leaves the box, at each `/wave` | owner | Accepted, amended by 0028 |
| [0026](0026-loop-floors-on-the-quota.md) | The loop uses the quota freely up to 80% | owner | Accepted, amended by 0027, 0029 |
| [0027](0027-loop-pauses-at-60-percent.md) | The loop pauses at 60% of the 5 hours | owner | Accepted, amended by 0029 |
| [0028](0028-wave-merged-in-parts.md) | A wave may reach `main` in parts | owner | Accepted |
| [0029](0029-loop-strict-limits-on-the-quota.md) | The loop has a strict limit on each share of the quota | owner | Accepted |

New ADRs start from `TEMPLATE.md`, in this folder.
