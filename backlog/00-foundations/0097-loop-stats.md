---
id: "0097"
title: "Loop stats"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0096"]
decisions: []
---

## Context
Asked by the owner on 2027-01-02. A ticket of the loop takes about 40 minutes and nothing says where they go. `pnpm loop usage`
gives weighted tokens without the price of the model, and no duration. The quality of what the loop delivers suits the owner:
the aim is to see before changing anything.

A first reading by hand (tickets 0040 to 0059) gave: the full `pnpm test` is close to half of a ticket, the reviewers about one
minute as they run in parallel, and their model more than half of the cost at API price. The command makes this repeatable.

Everything needed is already on the host, in `.logs/loop/`: nothing new is recorded, nothing is sent, no quota is spent. A box
has no such logs, hence `owner_only`.

## Plan
1. `pnpm loop stats` (all tickets) and `pnpm loop stats <NNNN>` (one), in `scripts/loop-stats.sh`, in bash and `jq`, read only.
2. **Time**, from `events.tsv`: each step of each ticket, and the median.
3. **Inside a session**, from `<NNNN>/implement.jsonl` and `review.jsonl`: full tests, targeted tests, reviewers (wall time, as
   they overlap), the rest.
4. **Red full tests:** how many, and what broke: unit, e2e or coverage.
5. **Cost** at API price by model, from the `result` lines.
6. **Findings** by reviewer and severity, from `## Review` of the ticket.
7. A page in `docs/concepts/loop.md`, and the command in `pnpm loop help`.

Traps met by the first reading:
- A wait for the quota lasts hours, inside a step or a session: told apart, never counted as work.
- A resumed session appends to the same log, and its `result` cost is cumulative over the session.
- A test command piped to `tail` hides its exit code: red is read in the output.
- The tables of `## Review` differ from a ticket to the next: a figure that can't be read is shown as unknown, never as zero.
- A log comes from the box: untrusted, as in `loop.sh` (`plain`, no text inside `(( ))`).

## Done when
- `pnpm loop stats` prints, for the tickets that have logs, the time by step and by kind of work, the red tests and the cost by
  model, with the medians.
- `pnpm loop stats <NNNN>` also prints the findings of that ticket by reviewer and severity.
- A ticket with a missing or cut log shows what is known and does not stop the command.
- `./scripts/loop-trial.sh` passes.
