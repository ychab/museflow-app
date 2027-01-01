---
id: "0062"
title: "The whole journey in one go"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0018", "0053", "0056", "0059", "0060"]
decisions: []
---

## Context
The wave is judged on the whole journey, from an empty account to a rated playlist. Each ticket proved its step; this one proves
that they hold together, and gives the owner something to try.

## Plan
1. One e2e test walks it, at the phone's size and at the desktop's: register, connect, import, build, ask for a playlist, rate it,
   listen to one track.
2. `pnpm qa:data` gives one account per stage: new, history imported, profile ready, playlist to rate. All fictional.
3. `docs/product/index.md` and `docs/product/try-it.md` tell the journey.
4. Every gap met is a new ticket, not a fix here.

## Done when
- The e2e test is green at both sizes.
- The owner can follow `docs/product/try-it.md` from `pnpm qa` to a rated playlist, with no other help.
