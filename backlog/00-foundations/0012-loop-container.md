---
id: "0012"
title: "The loop's container"
epic: 00-foundations
status: todo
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
2. Check: a request to a host outside the list fails; `make test` passes inside.

## Done when
- `make test` passes inside the container, and an outbound call to an unlisted host is refused.
