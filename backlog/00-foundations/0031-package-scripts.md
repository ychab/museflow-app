---
id: "0031"
title: Commands in package.json
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0029"]
decisions: []
---

## Context
The project runs its commands through a `Makefile`, a habit of the backend. The owner wants a frontend project that a
JavaScript developer reads without learning Make: the commands become `scripts` of `package.json` (the owner,
2026-12-27). ADR 0016 and `AGENTS.md` name the `make` targets today.

## Plan
1. Every target of the `Makefile` becomes a script, named as the JavaScript world names it (`dev`, `build`, `preview`,
   `lint`, `format`, `test`, `test:unit`, `test:e2e`, `docs:dev`, …). The `Makefile` goes: no wrapper left behind.
2. A new ADR records the names and supersedes the part of ADR 0016 about the commands.
3. `.githooks/`, `.claude/hooks/`, both workflows, `scripts/`, `README.md`, `AGENTS.md`, `docs/`, the reviewer agents and
   the messages that say `make …` follow. The accepted ADRs keep their text.
4. Regenerate the API client (`orval.config.ts` writes `make api-sync` in its header).

## Traps
- **What `make install` did beyond installing:** the git hooks and Playwright's browser. A new clone must still get both.
- **`VITE_API_URL`:** the `Makefile` gives its local default, and `vite.config.ts` refuses to run without it. Vite's habit
  is a committed `.env.development`, but `AGENTS.md` forbids committing a `.env`: keep the rule, give the default
  elsewhere. An override from the shell must still win (`scripts/demo.sh`, `scripts/e2e.sh`).
- **`ASTRO_TELEMETRY_DISABLED`** is exported by the `Makefile`: each command that runs Astro still needs it.
- **`astro sync` runs before the lint:** without it a fresh clone fails in CI, not on a machine that has built before.
- **`make` stays needed for the e2e tests and the demo:** `scripts/backend.sh` calls the backend's own `Makefile`. Do
  not change it, and say so in the README.
- **pnpm's own commands** (`install`, `outdated`, …) hide a script of the same name.

## Done when
- No `Makefile`, and no text outside `backlog/`, `decisions/` and the accepted ADRs tells to run a `make` target of this
  repository.
- On a fresh clone, one documented sequence installs everything, hooks and browser included.
- `lint`, `build` and `test` pass in CI, and a commit still runs the lint.
