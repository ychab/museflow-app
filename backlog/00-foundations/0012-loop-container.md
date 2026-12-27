---
id: "0012"
title: "The loop's container"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0008"]
decisions: []
---

## Context
ADR 0010: a devcontainer that mounts only this repository, with an outbound firewall to the Claude API, npm and
GitHub, able to start the backend's e2e stack.

## Plan
1. The container and its firewall; Docker socket or Docker-in-Docker, weighed in the ticket and noted in ADR 0010's
   consequences by a new ADR if it changes them.
2. Check: a request to a host outside the list fails; `pnpm test` passes inside.

## Done when
- `pnpm test` passes inside the container, and an outbound call to an unlisted host is refused.

## Result
A micro-VM instead of a container, chosen by the owner on 2026-12-27: ADR 0021 says why, `docs/concepts/loop-box.md` how to use it.

- `pnpm box up` builds it from nothing in under 2 minutes; `pnpm test` passes in it, images of the backend built there included.
- `pnpm box check` makes 22 attempts to get out, all refused. Walls taken down on purpose were each noticed, after two
  corrections: an empty answer passed for a refusal, and Docker's MCP gateway was not looked at (found by the reviewers).
