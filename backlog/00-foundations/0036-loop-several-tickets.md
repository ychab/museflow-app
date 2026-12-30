---
id: "0036"
title: "The loop runs tickets one after the other"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0014"]
decisions: []
---

## Context
ADR 0022: the loop runs one ticket per launch, until the owner knows what a ticket uses and is worth. This ticket holds the
rest of ADR 0009, but for parallel tickets (0040). To take up with him, on the figures of `.logs/loop/usage.csv`.

## Plan
1. Pick the next ready ticket, and go on until none is.
2. A cap: stop once the week has lost 10% (asked by the owner on 2026-12-27), if the figure `pnpm loop` shows is reliable.
3. Wait for the usage limit to reset: `CLAUDE_CODE_RETRY_WATCHDOG` does it inside Claude Code.
4. Keep the laptop awake meanwhile (`systemd-inhibit`).

## Done when
- The loop ran two tickets in a row without the owner: 0042 and 0043, by `pnpm loop all`.
- Its trial stops at the cap. Chosen by the owner on 2026-12-30, as two small tickets use about a point of the week.
