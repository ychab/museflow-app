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
| `pnpm loop` | shows these commands |
| `pnpm loop tree` | what is left, each ticket under what it waits for, the running one marked |
| `pnpm loop 0042` | runs this ticket, or resumes it where it stopped |
| `pnpm loop all` | runs the ready tickets of a wave one after the other, within [limits](#several-tickets-in-a-row) on your 5 hours and your week |
| `pnpm loop all --window-hourly 90` | the same, but a ticket may begin until the 5 hours are at 90%, instead of 70% |
| `pnpm loop all --window-weekly 100` | the same, but a ticket may begin until the week is used up, instead of 80%. The two flags go together |
| `pnpm loop watch` | live, in a terminal you leave open: does it run, on what, what comes next. Not the tokens used |
| `pnpm loop usage` | what the tickets used of your quota |
| `pnpm loop stats` | where their time and their cost went ([below](#where-the-time-goes)) |

In its own terminal, a session of Claude says nothing until it ends, ten minutes or more for a long review. To know that the
loop is not stuck, open `pnpm loop watch` in another one.

Leave your clone on any branch but the wave: the script must be able to move it. You may change branch while a ticket
runs, or waits for its turn, as the loop works on a copy of its scripts. `/post-merge` still refuses meanwhile: it may
check out and pull the wave, which the loop could then no longer move. A second `pnpm loop 0042` waits for the first one to
end. While the trial of the loop runs (`scripts/loop-trial.sh`), a ticket is refused: the trial resets the box. Ctrl+C
stops the loop and its box.

## Follow it live

`pnpm loop watch` only reads: open it, leave it with `q`, as often as you like. It spends nothing, and the loop goes on.

- **The first line answers "does it still run?"**, and why not if it stopped. `?` explains each state.
- **`SILENT` is the one to worry about:** Claude writes at least every minute and a half, so 5 minutes without a word are not
  normal. The gates and the merge are commands, which write nothing until they end: 30 minutes for them.
- **`Next` is a forecast**, as if every ticket were merged. A blocked ticket, or your quota, may change it.
- **The duration of a ticket** is that of its last launch, its waits for your quota included. It is missing for the tickets that ran before
  this screen existed.

## The tree

```text
wave/1
✔  0001  A first screen
▶  ├─ 0002  A second one   ◀ review, 12 min
   │  └─ 0004  What needs both   +0003
●  └─ 0003  A third one

Outside these waves: 0005
For you: 0006
```

`pnpm loop tree` shows the open waves. Under them: the tickets of an epic that you have not accepted into a wave, then yours
from the other waves. A ticket is drawn once, under the longest chain it waits for: after `+` come the others
it still waits for. The done tickets stay, to show how far the wave is. It is a picture of the moment: `watch` is the live one.

## Several tickets in a row

`pnpm loop all` is for when you are away. It takes a ticket that began first, then the others in the order of their numbers, all of
one wave.

```mermaid
flowchart LR
  pick{"a ticket<br/>is ready?"} -- yes --> cap{"week at 80%<br/>or more?"}
  cap -- no --> window{"5 hours at 70%<br/>or more?"}
  window -- no --> run["pnpm loop 0042"]
  window -- "yes: wait for the reset" --> run
  run -- "merged, or blocked" --> pick
  run -. "stopped" .-> you["your turn"]
  cap -- yes --> you
  pick -- no --> you
```

- **No ticket begins at a limit or above.** Nothing else counts: no number of points to work out.
- **The 5 hours, 70%:** the loop waits for the reset, then goes on. What is left is for you, to test what is done.
- **The week, 80%:** the loop stops, as its reset may be days away. After a ticket, it also stops if Claude gives no figure of the week.
- **At the launch,** the loop asks the smallest model for both shares, before its first ticket: from 80% of the week, it begins
  nothing. Without a figure, the first ticket begins anyway, and brings one.
- Your own sessions count too. Both limits are on what begins: a ticket that runs may go past them.
- **If a ticket hits the real limit while it runs**, its session waits for the reset and goes on, where `pnpm loop 0042` stops.
  For both waits, `pnpm loop watch` says until when. At the limit of the week, it stops, unless the reset is less than 5 h 30 away.
- **Leave the lid open:** the laptop does not fall asleep by itself meanwhile, but a closed lid still puts it to sleep.
- `/post-merge`, the trial of the loop and a second `pnpm loop all` are refused until the last ticket ends. A ticket you name
  meanwhile waits for the current one only.
- **Notifications:** when a ticket is blocked, and when the run ends. A merged ticket sends none.

The decisions: [ADR 0024](../adr/0024-loop-ready-tickets-under-a-cap.md), [ADR 0026](../adr/0026-loop-floors-on-the-quota.md) and
[ADR 0029](../adr/0029-loop-strict-limits-on-the-quota.md).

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

## Test a part before the end

You need not wait for the whole wave. While the loop waits for your quota, or whenever you like, `/qa <N>` in Claude prepares the
test of what is finished (not to be confused with `pnpm qa`, which starts the app).

```mermaid
flowchart LR
  cut["/qa 1<br/>Claude proposes where to cut,<br/>and reads the diff"] --> test["you test<br/>on the branch qa/1-…"]
  test -- "something to change" --> fix["/qa 1<br/>small defects fixed there,<br/>the rest becomes tickets"] --> test
  test -- "all good" --> pr["/pr 1<br/>the pull request"] --> merge["you merge"] --> back["/post-merge<br/>main goes back into the wave"]
  back --> loop["pnpm loop all"]
```

- **A part is all that comes before one finished ticket.** A ticket under way is never in it. One in the middle can't be left out:
  it is fixed, or the part waits.
- **The loop may go on meanwhile:** the part has its own branch. But it shares your quota, and `/post-merge` is refused until it
  is stopped. Ctrl+C stops it, even in the middle of a ticket; `pnpm loop all` resumes there.
- **If `/post-merge` meets a conflict**, Claude solves it there. Do not start the loop before it says so: the wave lacks your fixes.
- **One part at a time**, and `/wave <N>` still ends the wave, with what is left.

The decision: [ADR 0028](../adr/0028-wave-merged-in-parts.md).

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

## Where the time goes

`pnpm loop stats` reads the logs of the tickets and prints three tables, ticket by ticket with the medians. One line of
each, with made-up figures:

```text
ticket      prepare implement    gates  review   again   merge   block    total     wait
0042           10 s    14 min    2 min  18 min   3 min    12 s       -   37 min        -

ticket          full tests          targeted  reviewers     rest    red: unit  e2e  cov  ?
0042             6 × 15 min         4 × 2 min      1 min   12 min            1    0    1  2

ticket       sonnet     opus    total
0042           2.10     2.90     5.00
```

`6 × 15 min` is six runs, 15 minutes in all. `again` is the gates after the review, `block` the step of a blocked ticket,
`cov` the coverage.

- **the time of each step**, as noted for `watch`: a ticket that ran before it shows `?`;
- **inside the sessions**: the full `pnpm test`, the targeted runs, the reviewers (in parallel, so the time they cover, not
  their sum) and the rest. A wait for your quota is taken out of all of them;
- **the red full runs** and what broke: unit, e2e, coverage;
- **the cost at API price** by model. A subscription does not pay it: it says which work weighs, not what you owe.

`pnpm loop stats 0042` adds the findings of that ticket, by reviewer and severity, from its `## Review`. It only reads, and
spends nothing.

Read with care:

- **A full run is a command that holds `pnpm test`.** Its time is that of the whole command, which often runs `check` and
  `build` first. It counts once if it loops, and counts even if it failed before reaching the tests.
- **`?` is never zero.** A red run may go unseen when the command cut its output: it is counted under `?`.
- **`≥`** marks a figure left incomplete by a session that was killed or ended without an answer.

## What it used

The figures are millions of **weighted tokens**: a token read again from the cache counts for 0.1, one put in it for 1.25, one
written by Claude for 5, as the prices of a model do. The price of the model itself is left out: the reviewers, on Opus, cost
more than their figure says. The share of your quota, before and after, is the one Claude gives: it counts your own sessions too.

The logs of a ticket are in `.logs/loop/<NNNN>/`. The decision: [ADR 0022](../adr/0022-loop-one-ticket-at-a-time.md).
