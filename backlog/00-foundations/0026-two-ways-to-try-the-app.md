---
id: "0026"
title: "Two ways to try the app"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0022"]
decisions: ["0003"]
---

## Context
On 2026-12-27 the owner set how he tests:
- **a feature, before its merge:** on the e2e stack, whose data is thrown away. The agent prepares the data the feature needs
  and gives the steps in the pull request (`AGENTS.md`, Manual tests);
- **the whole app, now and then, on `main`:** a demo with real data that stays, which calls the real providers and is paid.

Today `pnpm demo` is the first one. He also found that the script hides what it starts: he had to read it to learn that the
stack is the backend's, and where its emails and its logs are.

## Plan
1. The names follow decision 0003.
2. For the stack that is thrown away: commands to start it, follow its logs and list its containers, passed on to the
   backend's own (`e2e-up`, `e2e-logs`, `e2e-ps`), so that `pnpm run` lists them all.
3. A way to load the data of a feature, called by the agent and by the owner with one command. Before wave 1's first screen
   that needs music.
4. `docs/product/try-it.md` tells the two apart, and says which one is paid.

## Done when
- `pnpm run` lists the commands of each way, and `docs/product/try-it.md` says for each whether the data stays and whether
  it is paid.
- The owner opens the emails and the logs without reading a script.
