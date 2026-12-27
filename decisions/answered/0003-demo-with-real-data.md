---
id: "0003"
title: Which backend serves the demo with real data?
kind: architecture
raised_by: "0026"
blocks: ["0026"]
---

## Context
The owner wants to try `main` now and then with real data that stays, on the real Spotify and OpenRouter. The e2e stack cannot:
its network has no way out, and the tests drop its data.

## Options
**A. The development stack of the backend.** `make run` already calls it (port 8000): the owner's account, history and
profiles are there, and they stay. Nothing to build. The app then runs against the branch checked out in the backend, which
may differ from `api/BACKEND_SHA`. `make demo` becomes this one, and the stack that is thrown away gets another name, such as
`make try`.

**B. A third stack, for the demo alone.** Always at the right commit, apart from the development. Costs a file to maintain,
real keys to give it, 11 more containers, and a history to import and profiles to pay for again.

## Recommendation
A: it exists, and holds the data already. B only if the backend's development gets in the way of the demos. In both cases the
owner starts it himself: an agent never touches the development stack, nor makes a paid call.

## Answer
2026-12-27: A. The demo with real data runs on my default development stack of MuseFlow, with its data.
