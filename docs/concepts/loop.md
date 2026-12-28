---
title: "The loop"
---

**In one sentence:** you name a ticket, and a script takes it to the wave alone, with Claude for the work and commands for the
judgement.

It is close to a CI pipeline, except that one of its steps writes the code. As in a pipeline, the script decides what comes
next: Claude never merges, and never says by itself that the work is good.

```mermaid
flowchart LR
  prepare["prepare<br/>the branch"] --> implement["implement<br/>session 1"]
  implement --> gates["gates<br/>check, build, test"]
  gates -- "red, 3 times at most" --> implement
  gates -- green --> review["review<br/>session 2, fresh"]
  review --> again["gates again"]
  again -- "red, 3 times at most" --> review
  again -- green --> merge["merge<br/>into the wave"]
  implement -. "a question for you" .-> block["blocked"]
  review -.-> block
```

## Use it

| Command | What it does |
|---|---|
| `pnpm loop` | lists the tickets that are left: ready, or why not |
| `pnpm loop 0042` | runs this ticket, or resumes it where it stopped |
| `pnpm loop status` | the step it is at, and what the last tickets used |

Leave your clone on any branch but the wave: the script must be able to move it. A second `pnpm loop` waits for the first one to
end. Ctrl+C stops the loop and its box.

## How it ends

- **Merged:** the ticket is in `wave/<N>`. Read the files it lists before you check that branch out: they may run on your
  machine ([why](loop-box.md#what-it-does-not-protect)).
- **Blocked by a question:** check out the wave, write under `## Answer` in the file it names, commit, go back to your branch,
  then `pnpm loop` with the same number. The code already written waits on the branch of the ticket, in the box.
- **Blocked by a dead end:** the ticket says what was tried, under `## Dead end`. Settle it, set its status to `todo` on the wave.
- **Stopped:** your usage limit, a crash, a reboot. The same command resumes it, the conversation of Claude included.

## What it used

The figures are millions of **weighted tokens**: a token read again from the cache counts for 0.1, a token written by Claude for 5,
as their prices do. The share of your quota, before and after, is the one Claude gives: it counts your own sessions too.

The logs of a ticket are in `.logs/loop/<NNNN>/`. The decision: [ADR 0022](../adr/0022-loop-one-ticket-at-a-time.md).
