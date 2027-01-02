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
    box -- "pnpm box fetch" --> clone
    box --> proxy["The proxy of sbx<br/>+ your Claude session"]
  end
  proxy -- "in the list" --> internet["npm, GitHub, Claude…"]
  proxy -. "anything else" .-x refused["Refused"]
```

The **proxy** is a gateway for what goes out, as nginx is one for what comes in: every request passes through it, and it
reads the name of the host. It is outside the box, so even the administrator account inside cannot change its list. It adds your Claude session to the requests, so
the box never holds it.

## Use it

Once: `sudo apt install docker-sbx`, then `sbx login` with a Docker account. It needs Ubuntu 24.04 or later, a processor with
virtualisation (KVM) and [Docker's apt repository](https://docs.docker.com/engine/install/ubuntu/).

| Command | What it does |
|---|---|
| `pnpm box up` | creates the box, or starts it, and applies the list of hosts |
| `pnpm box claude` | opens Claude in it; the first time, `/login` with your subscription |
| `pnpm box check` | tries to get out of it, and fails if one way works. Run it again after the `/login`, and after an update of `sbx` |
| `pnpm box run pnpm test` | runs a command in it |
| `pnpm box fetch` | brings its branches to your clone, as `sandbox-museflow-loop/<branch>`, and forgets those deleted there |
| `pnpm box down` | stops it; the next `up` finds everything back |
| `pnpm box destroy` | deletes it, with the commits you have not fetched |

`up`, `down` and `destroy` are refused while [the loop](loop.md) runs a ticket.

Its ports are its own: `pnpm qa` runs on your laptop while the tests run in the box.

## When a host is refused

A new tool may need a new host. `sbx policy log museflow-loop` lists what was refused. Add the host to
`scripts/loop-hosts.txt` with its reason, then `pnpm box up`. A host that serves everybody's files, such as Google's storage, is
opened on one path only.

## What it does not protect

- **What comes out of it.** The branch of an agent is code: once checked out, `pnpm install` or a commit runs it on your
  laptop. You are not asked to read it: Claude does, at [`/wave`](loop.md#the-end-of-a-wave) or [`/qa`](loop.md#test-a-part-before-the-end), before anything is checked out. It reads the
  whole diff of the wave: scripts, hooks, dependencies, and the app's own code. A reviewer that is a model can be fooled by what it
  reads ([ADR 0025](../adr/0025-claude-reads-what-leaves-the-box.md)).
- **What it may read.** The box sees your whole folder, what git ignores included (`.logs/`, a `.env`), and a hostile package
  could send it to GitHub, which is in the list. Keep no secret and no real data there.
- **The neighbours of an allowed host.** The proxy believes the name a connection gives. A site on the same servers as an
  allowed one can be reached under that name.

The decision and what was turned down: [ADR 0021](../adr/0021-loop-micro-vm.md).
