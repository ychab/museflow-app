---
id: "0036"
title: "The loop runs several tickets"
epic: 00-foundations
status: blocked
owner_only: true
depends_on: ["0014"]
decisions: []
---

## Context
ADR 0022: the loop runs one ticket per launch, until the owner knows what a ticket uses and is worth. This ticket holds the
rest of ADR 0009. To take up with him, on the figures of `.logs/loop/usage.csv`.

## Plan
1. Pick the next ready ticket, and go on until none is.
2. A cap: stop once the week has lost 10% (asked by the owner on 2026-12-27), if the figure `pnpm loop` shows is reliable.
3. Wait for the usage limit to reset: `CLAUDE_CODE_RETRY_WATCHDOG` does it inside Claude Code.
4. Keep the laptop awake meanwhile (`systemd-inhibit`).
5. Parallel tickets in worktrees. The e2e stack is one for all of them (one compose project, port 3000): their runs queue on a
   lock, chosen by the owner on 2026-12-27. A merge conflict gets its own session.

## Done when
- The loop ran two tickets in a row without the owner, and stopped at the cap.
