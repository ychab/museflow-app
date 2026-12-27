---
title: "0010. The loop runs in a dedicated container"
---

- **Status:** Accepted, amended by [0021](0021-loop-micro-vm.md) (a micro-VM, its list of hosts)
- **Date:** 2026-12-03
- **Decided by:** owner

## Context
The loop runs unattended for hours with permission prompts turned off (`--dangerously-skip-permissions`), on the
owner's laptop, which also holds his SSH keys, his other projects and his personal files. It installs packages from
npm, any of which could be malicious.

## Decision
The loop runs inside a **dedicated Docker container** (a devcontainer) that mounts only this repository, with an
outbound firewall limited to what the work needs: the Claude API, the npm registry, GitHub (to fetch the backend at
its pinned SHA). The backend stack of the e2e tests is started by the container (Docker socket or Docker-in-Docker,
settled by the ticket that builds it).

## Alternatives
- **On the host with Claude Code's sandbox**: simpler for Docker, but weaker isolation than a container.
- **On the host without isolation**: an agent or a package gone wrong could reach everything the owner's account can.

## Consequences
- A misbehaving agent or package is confined to the repository and the allowed hosts.
- Sharing the host's Docker socket gives the container control of the host's Docker; the ticket that builds the
  container weighs it against Docker-in-Docker.
- Interactive sessions with the owner can still run on the host.
