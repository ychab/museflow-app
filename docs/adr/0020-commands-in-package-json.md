---
title: "0020. The commands are the scripts of package.json"
---

- **Status:** Accepted
- **Date:** 2026-12-27
- **Decided by:** agent (the owner decided that the `Makefile` goes; the names and the tools are the agent's)

## Context
The commands lived in a `Makefile`, a habit of the backend. The owner wants a project that a JavaScript developer reads
without learning Make (ticket 0031). This ADR supersedes what [ADR 0016](0016-stack.md) says about the commands; its stack
stands.

## Decision
The commands are the `scripts` of `package.json`, run with `pnpm`. `pnpm run` lists them.

| Command | What it does |
|---|---|
| `pnpm install` | Node.js, the dependencies and the git hooks: pnpm runs the `prepare` script by itself after an install |
| `pnpm exec playwright install chromium` | The browser of the tests, once: Playwright's own command |
| `pnpm dev`, `pnpm build`, `pnpm preview` | Vite's three |
| `pnpm check` | Every gate: the commit hook and the CI run it |
| `pnpm typecheck`, `lint`, `lint:layers`, `lint:unused`, `format:check`, `api:check`, `docs:build` | One gate alone |
| `pnpm lint:fix`, `pnpm format` | Fix, then format |
| `pnpm test` | `test:unit`, `test:e2e`, `test:coverage`, in this order |
| `pnpm try`, `pnpm try:up`, `try:data`, `try:logs`, `try:ps`, `try:down` | The app on the backend's throwaway stack, and that stack alone |
| `pnpm demo` | The app on the owner's development stack, with real data: paid |
| `pnpm api:sync`, `pnpm docs:dev` | The API client, the documentation with live reload |

- **`lint` is the linter alone**, as a JavaScript developer expects; all the gates together are `check`.
- **`lint` starts with `docs:typegen`:** Astro writes the types of its virtual modules, which oxlint reads. A fresh clone
  has none, so without it the CI fails and a machine that has built before does not.
- **No new dependency.** `check` chains its steps with `&&`; the git hooks are one `git config` line.
- **A default that the `Makefile` exported lives where it is read:** the local `VITE_API_URL` in `vite.config.ts`,
  `ASTRO_TELEMETRY_DISABLED` in the scripts of `website/`. The coverage thresholds are in `.nycrc.json`.
- **The scripts need a POSIX shell**, as the `Makefile` and `scripts/` already did: Linux, macOS or WSL.

## Alternatives
- **Husky or Lefthook** for the git hooks: known names, and a dependency to do what one line does.
- **npm-run-all2, or Turborepo,** to chain or cache the gates: worth it if `check` becomes slow.
- **A committed `.env.development`:** Vite's habit, against the rule that no `.env` is ever committed.
- **A `postinstall` that downloads the browser:** a plain install, as in the documentation's workflow, would download it
  for nothing.

## Consequences
- `make` is still needed to run the browser tests and `pnpm try`: `scripts/backend.sh` calls the backend's own `Makefile`.
- Accepted risk: `pnpm demo` serves real data through Vite's development server, without the security headers of
  [ADR 0006](0006-hosting-and-domains.md), which only `pnpm preview` sends.
- A local `pnpm install` may update the lockfile, where `make install` refused a mismatch ([ADR 0016](0016-stack.md)):
  only the workflows pass `--frozen-lockfile`.
- `prepare` needs a git repository: an install from a copy without `.git` would fail.
- `make outdated` has no script: `pnpm outdated -r` is pnpm's own command.
- A build without `VITE_API_URL` points at the local API, as `make build` did: the deployment will have to set it.
