---
title: "The loop"
---

**In one sentence:** you name a ticket, or let it take the ready ones, and a script takes each to the wave alone, with Claude for the work and commands for the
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
  gates -. "still red" .-> block
  again -. "still red" .-> block
```

## Use it

| Command | What it does |
|---|---|
| `pnpm loop` | lists the tickets that are left: ready, or why not |
| `pnpm loop 0042` | runs this ticket, or resumes it where it stopped |
| `pnpm loop all` | runs the ready tickets of a wave one after the other, until your week has lost 10 points |
| `pnpm loop all 5` | the same, with a cap of 5 points |
| `pnpm loop status` | the step it is at, and what the last tickets used |

A session of Claude says nothing until it ends, ten minutes or more for a long review: the loop is not stuck.

Leave your clone on any branch but the wave: the script must be able to move it. You may change branch while a ticket
runs, or waits for its turn, as the loop works on a copy of its scripts. `/post-merge` still refuses meanwhile: it may
check out and pull the wave, which the loop could then no longer move. A second `pnpm loop 0042` waits for the first one to
end. While the trial of the loop runs (`scripts/loop-trial.sh`), a ticket is refused: the trial resets the box. Ctrl+C
stops the loop and its box.

## Several tickets in a row

`pnpm loop all` is for when you are away. It takes a ticket that began first, then the others in the order of their numbers, all of
one wave.

```mermaid
flowchart LR
  pick{"a ticket<br/>is ready?"} -- yes --> run["pnpm loop 0042"]
  run -- "merged, or blocked" --> cap{"the week lost<br/>10 points?"}
  cap -- no --> pick
  run -. "stopped" .-> you["your turn"]
  cap -- "yes, or no figure" --> you
  pick -- no --> you
```

- **The cap** is counted from the start of the launch, in the share of the week that Claude gives. Your own sessions count too. It is looked
  at between two tickets: the last one may go past it.
- **At the limit of the 5 hours**, it waits for the reset and goes on, where `pnpm loop 0042` stops. `pnpm loop status` says until
  when. At the limit of the week, it stops, unless the reset is less than 5 h 30 away.
- **Leave the lid open:** the laptop does not fall asleep by itself meanwhile, but a closed lid still puts it to sleep.
- `/post-merge`, the trial of the loop and a second `pnpm loop all` are refused until the last ticket ends. A ticket you name
  meanwhile waits for the current one only.
- **Notifications:** when a ticket is blocked, and when the run ends. A merged ticket sends none.

The decision: [ADR 0024](../adr/0024-loop-ready-tickets-under-a-cap.md).

## How it ends

When a ticket is merged or blocked, the last lines are the commands to type next: you have nothing to remember.
With `pnpm loop all`, they come once, after the last ticket.

- **Merged:** the ticket is in `wave/<N>`. What it changed may run on your machine
  ([why](loop-box.md#what-it-does-not-protect)): `/wave <N>` reads it before that branch is checked out.
- **Before you check out the wave yourself**, type `/wave <N> read` in Claude: it reads what changed and stops there. The loop
  reminds you.
- **Blocked by a question:** check out the wave, write under `## Answer` in the file it names, commit, go back to your branch,
  then `pnpm loop` with the same number. The code already written waits on the branch of the ticket, in the box.
- **Blocked by a dead end:** the ticket says what was tried, under `## Dead end`. Settle it, then the same steps:
  check out the wave, set the status of the ticket to `todo`, commit, go back to your branch, `pnpm loop` with the same number.
- **Stopped by your usage limit, a crash or a reboot:** the same command resumes it, the conversation of Claude included.
- **Stopped by a conflict** between the ticket and the wave: `pnpm box claude`, ask it to merge `origin/wave/<N>` into the branch of the
  ticket and to commit, leave it, then the same command.
- **"Not in wave/N yet":** the ticket was written on `main` after the wave began. Merge `main` into the wave.
- **"Refused: the box changed more…":** a blocked ticket may only bring its question. Do not check that branch out: something in the
  box wrote where it should not. The wave did not move, so `/wave <N> read` would not see them: ask Claude the sentence that the
  loop prints.

## The end of a wave

When no ticket of the wave is ready nor waits for you, the loop asks you to type `/wave <N>` in Claude. From there, each step ends with what
you have to do. When a ticket is merged and others are still ready, the last lines list them, then recall the command.

```mermaid
flowchart LR
  report["/wave 1<br/>Claude reads the diff,<br/>then the report in the pull request"] --> test["you test<br/>with the commands it gives"]
  test -- "something to change" --> sort["/wave 1<br/>your notes become tickets"]
  sort --> loop["pnpm loop 0043"] --> report
  test -- "all good" --> close["/wave 1<br/>the epic is done"] --> merge["you merge"] --> clean["/post-merge"]
```

Before anything is checked out, `/wave` may ask you one question: what the wave brings that only you can allow, such as a new
dependency. You answer it without reading code.

Your notes are in `waves/<N>/FEEDBACK.md`, one line each: write them there, or say them to Claude, in any language. Nothing is pushed
and no ticket is written before your go. The decision: [ADR 0023](../adr/0023-wave-review-in-its-pull-request.md).

## What it used

The figures are millions of **weighted tokens**: a token read again from the cache counts for 0.1, one put in it for 1.25, one
written by Claude for 5, as the prices of a model do. The price of the model itself is left out: the reviewers, on Opus, cost
more than their figure says. The share of your quota, before and after, is the one Claude gives: it counts your own sessions too.

The logs of a ticket are in `.logs/loop/<NNNN>/`. The decision: [ADR 0022](../adr/0022-loop-one-ticket-at-a-time.md).
