---
epic: 00-foundations
title: Foundations
status: running
wave: 0
---

## Goal
Everything the autonomous loop needs before it can be trusted with a wave, built interactively with the owner: the
backend prerequisites, the design direction, the stack and its gates, a canonical feature that every later ticket
imitates, the documentation site, and the loop itself with its reviewers. The backend's lesson applies: the reference
code and the written standards come first, the agent second.

## Scope
- In: the tickets of this folder.
- Out: any user journey beyond registration, login and logout (wave 1).

## Done when
- The canonical login works end to end against the real stack, with 100% coverage and green gates.
- The loop ran a trivial ticket by itself, from `todo` to merged, inside its container, through its reviewers.
- `AGENTS.md` v1 holds the stack's rules, each pointing to its ADR.
- The end of a wave is defined: the loop writes its report, the owner's feedback becomes tickets (0016), and `main`
  accepts nothing but the owner's merge (0017).
