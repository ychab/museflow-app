---
title: "The box of the loop"
---

**In one sentence:** the agents that work alone do it in a small virtual computer, which holds this repository and nothing else
of yours.

## Why a container is not enough

A container is a process of your machine behind a partition: enough to run your PostgreSQL. But the agents must start the
backend's stack, so they need to command a Docker, and whoever commands **your** Docker commands your machine:

```
docker run -v /:/host ...        # your whole disk, SSH keys included, open in a container
```

A **micro-VM** has its own Linux kernel and its own Docker. The same command run inside shows the disk of the box, not yours.

```mermaid
flowchart LR
  subgraph laptop["Your laptop"]
    clone["Your clone"]
    subgraph box["The box"]
      agent["Claude, pnpm, Chromium"] --> docker["Its own Docker:<br/>the e2e stack"]
    end
    clone -- "read-only" --> box
    box -- "git fetch" --> clone
    box --> proxy["The proxy of sbx<br/>+ your Claude session"]
  end
  proxy -- "in the list" --> internet["npm, GitHub, Claude…"]
  proxy -. "anything else" .-x refused["Refused"]
```

The proxy is outside the box: even root inside cannot change its list. It also adds your Claude session to the requests, so
the box never holds it.

## Use it

Once: `sudo apt install docker-sbx`, then `sbx login` with a Docker account.

| Command | What it does |
|---|---|
| `pnpm box up` | creates the box, or starts it, and applies the list of hosts |
| `pnpm box claude` | opens Claude in it; the first time, `/login` with your subscription |
| `pnpm box check` | tries to get out of it, and fails if one way works |
| `pnpm box run pnpm test` | runs a command in it |
| `git fetch sandbox-museflow-loop` | brings its branches to your clone |
| `pnpm box down` | stops it; the next `up` finds everything back |
| `pnpm box destroy` | deletes it, with the commits you have not fetched |

Its ports are its own: `pnpm qa` runs on your laptop while the tests run in the box.

## When a host is refused

A new tool may need a new host. `sbx policy log museflow-loop` lists what was refused. Add the host to
`scripts/loop-hosts.txt` with its reason, then `pnpm box up`. A host that serves everybody's files, such as Google's storage, is
opened on one path only.

## What it does not protect

- **What comes out of it.** The branch of an agent is code: once checked out, `pnpm install` or a commit runs it on your
  laptop. Read the diff of `package.json`, `scripts/` and `.githooks/` first.
- **What it may read.** A hostile package could send the code to GitHub, which is in the list. The repository is public, so it
  holds no secret, and must not start to.

The decision and what was turned down: [ADR 0021](../adr/0021-loop-micro-vm.md).
