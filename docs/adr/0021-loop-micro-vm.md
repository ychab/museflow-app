---
title: "0021. The loop's box is a micro-VM, with its own Docker"
---

- **Status:** Accepted, amended by [0025](0025-claude-reads-what-leaves-the-box.md) (who reads what the box wrote)
- **Date:** 2026-12-27
- **Decided by:** owner

## Context
[ADR 0010](0010-loop-sandbox.md) puts the loop in a container, and leaves to ticket 0012 how that container starts the
backend's e2e stack. Both ways it names give the agent more than the repository:

- **the host's Docker socket:** whoever commands Docker can mount the whole disk in a new container;
- **Docker-in-Docker:** the image needs `--privileged`, which "provides full access to the host environment" (its
  documentation), rootless variant included. A firewall set inside that container could be undone from it.

Its list of hosts is too short as well: building the backend's image needs Docker Hub, GitHub's registry, Debian and PyPI,
and the tests need Playwright's Chromium.

## Decision
The loop runs in a **micro-VM of Docker Sandboxes** (`sbx`): a small virtual machine with its own Linux kernel and its own
Docker. `pnpm box` drives it (`scripts/loop-box.sh`).

- **Files:** the box works on a private clone. The owner's clone is mounted read-only. Its commits come out by
  `pnpm box fetch`; it holds no key to push anywhere.
- **Network:** everything is refused but the hosts of `scripts/loop-hosts.txt`, each with its reason. A proxy on the host
  applies it, out of the agent's reach, root or not. A new host is a change of that file, reviewed like the code.
- **Claude:** the owner's subscription, by `/login`. The box holds placeholders: `sbx` keeps the real session on the host and
  adds it to the requests on their way out.
- **Closed, though `sbx` opens them by default:** the owner's SSH agent, his browser, his claude.ai connectors (Google Drive
  among them), and the adding of MCP servers, which `sbx` runs on the host.
- **`pnpm box check` tries to get out**, by each way we know. The box is not declared safe on what a documentation says.

The rest of ADR 0010 stands: why the loop is locked up, and interactive sessions on the host.

## Alternatives
- **The host's Docker socket:** the least work, and no isolation.
- **Docker-in-Docker behind a proxy container:** no new tool, but an image, a proxy and security options to maintain here, for
  a weaker wall.
- **On the host, in auto mode:** nothing to install. A check of the agent's actions, which a hostile package does not go
  through.
- **`claude setup-token`:** a token valid for a year, readable in the box, to store and renew.
- **A second clone on the disk, mounted in the box:** its files visible live, one more folder to keep up to date.

## Consequences
- One more tool on the host, below version 1.0 when chosen (0.57): an update may change a default. Run `pnpm box check` after
  each one.
- It needs Ubuntu 24.04 or later, a processor with virtualisation (KVM) and a Docker account.
- `pnpm box up` changes the whole machine on three points, `sbx` having no narrower scope: the SSH agent and the browser are
  closed to every sandbox, a machine without a network policy gets "refuse everything", and the first two restart the
  service of `sbx`.
- Starting the box needs Docker's sign-in service: seen once, a slow answer refused a start that worked 7 seconds later.
- **Accepted risk, a leak:** the box can send what it reads to an allowed host such as GitHub, with an account that is not the
  owner's. It reads the owner's whole folder, what git ignores included: no secret nor real data may sit there.
- **Accepted risk, neighbours of an allowed host:** the rules match the name a connection announces. Sites that share the
  servers of an allowed one may be reached by announcing its name; `sbx` says so, and `test.pypi.org` answered that way.
- **Accepted, an empty gateway:** Docker's gateway to MCP servers stays reachable, whatever the rules. No server may be
  registered (`sbx mcp add`) on this machine without a new `pnpm box check`.
- **Accepted risk, the quota:** anything in the box can use the owner's Claude subscription, though not steal it. The limit
  on what the loop spends belongs to ticket 0014.
- **What the box writes is not safe outside of it.** Anything outside `src/` and `docs/` may run on the host once its
  branch is checked out there: scripts, git and Claude hooks, tool configurations, dependencies. Read that diff first.
- The progress of a ticket is read by a `pnpm box fetch`, not live in the owner's files.
