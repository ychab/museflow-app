---
title: "0017. Six layers, checked on every import"
---

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** agent

## Context
The backend's layers are enforced by import-linter, not by a reviewer. The app needs the same: agents write it, and an
agent in a hurry calls the API from a button. Everything in the frontend world allows it, so a rule must refuse it.

## Decision

```mermaid
flowchart TD
  routes["routes/ + main.tsx, router.ts<br/>a URL, bound to a screen"] --> screens
  subgraph feature["features/&lt;name&gt;/ (one per theme: auth, playlist, rating...)"]
    screens["*.tsx<br/>screens and components"] --> data["data/<br/>hooks: fetch, cache, change"]
  end
  screens --> ui["ui/<br/>shared components"]
  screens -. types only .-> api
  data --> api["api/<br/>the generated client, the tokens"]
  ui --> i18n["i18n/<br/>the texts"]
  screens --> i18n
  data --> lib["lib/<br/>plain functions"]
  api --> lib
  i18n --> lib
```

| Folder | Holds | May import | In the backend |
|---|---|---|---|
| `routes/`, `main.tsx`, `router.ts` | A URL, its parameters, the screen it opens; the assembly of the app | everything but `api/` and `data/` | the FastAPI routers and `main.py` |
| `features/<name>/*.tsx` | What the user sees and does | its own `data/`, `ui/`, `i18n/`, `lib/`; the **types** of `api/` | the response schemas and their templates |
| `features/<name>/data/` | The hooks that read and change data through the API | `api/`, `lib/` | the use cases |
| `ui/` | Buttons, dialogs, error blocks: what any screen can use | `i18n/`, `lib/` | |
| `api/` | The generated client, the tokens, the errors | `lib/` | the infrastructure adapters |
| `i18n/` | The languages and their texts | `lib/` | |
| `lib/` | Plain functions, without React | nothing | the domain |

- **A screen never calls the API**: it calls a hook of its feature's `data/`. It may use the API's types, which vanish at
  build time.
- **A feature never imports another.** What two of them share moves to `ui/`, `lib/` or `api/`; what shows them together is
  the route.
- **Only `api/` uses the network.** `fetch` is a global: it is never imported, so the import rules cannot see it. The linter
  refuses it by name everywhere else.
- No cycle, and no folder is created before it has a file.

Two tools enforce this in `make lint`: **dependency-cruiser** (`.dependency-cruiser.mjs`), the import-linter of JavaScript,
for the imports; **Oxlint** for the network globals. Each rule's message tells the agent what to do instead.

## Alternatives
- **The backend's `domain` / `application` / `infrastructure` names:** familiar, but the app has almost no domain of its own,
  the rules live in the API. The folders would be there for symmetry.
- **Folders by kind** (`components/`, `hooks/`, `pages/`): the common layout. One feature is then spread over the
  whole tree, and nothing says what may import what.
- **The layers in Oxlint alone:** one tool less. It matches the text of an import, not the file it resolves to: "a feature
  never imports another" cannot be written reliably.

## Consequences
- A new hook costs a file, even for one call. That is the price of screens that can be tested without a network.
- A screen that needs two features is composed in its route: if that grows heavy, the two features were one.
