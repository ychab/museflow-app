---
title: "0008. Decision rights between the owner and the agents"
---

- **Status:** Accepted
- **Date:** 2026-12-03
- **Decided by:** owner

## Context
The owner is a backend developer with fifteen years of Python and almost no frontend knowledge. He wants a product
engineer's role: decide what is built and how the system is shaped, and leave the frontend craft to the agents. An
agent that does not know where its authority ends either asks about everything or decides what it should not.

## Decision
| Who | Decides |
|-----|---------|
| Owner | **Business**: features, scope, priorities, wording that carries meaning |
| Owner | **Architecture**: platforms, hosting, the API contract, authentication, security posture, the agent workflow |
| Owner | **Navigation and UX rules**: the map of screens and URLs; how errors, running jobs, empty states and confirmations show |
| Agent | **The stack**: framework, libraries, build and test tooling |
| Agent | **The code layering**: modules, layers, import rules |
| Agent | **Dependencies** and every JavaScript, CSS and visual implementation detail within the accepted design direction |

- An agent decision with a structural reach (the stack, the layering, a cross-cutting pattern) is written as an ADR,
  in terms a backend developer can follow, with the analogy to the backend where one exists.
- An owner decision a ticket left open is never settled by an agent: it becomes a pending decision (ADR 0009).

## Alternatives
- **The owner reviews the stack and every dependency**: a veto he could not exercise knowingly, and a blocked loop.
- **The agent decides everything**: fastest, but the product would not be the owner's.

## Consequences
The owner reads ADRs rather than diffs to follow the agent's choices, and can overrule any of them with a new ADR.
