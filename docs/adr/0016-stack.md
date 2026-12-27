---
title: "0016. The stack: React and TypeScript, built to static files by Vite"
---

- **Status:** Accepted, amended by 0020 (the commands)
- **Date:** 2026-12-26
- **Decided by:** agent

## Context
The app needs a stack (ADR 0008: the agent chooses, the owner reads). What the other ADRs ask of it:

- static files, with a CSP that refuses inline scripts, inline styles and `eval` (ADR 0006);
- the same code wrapped later as iOS and Android apps (ADR 0002);
- an API client generated from `openapi.json` (ADR 0004), three languages (ADR 0013);
- sorts and filters kept in the URL, jobs followed until they end (ADR 0015);
- code written by agents and not read line by line by the owner: **an error must be caught by a tool, not by a review**.

The last one weighs most. At equal quality, the choice goes to the tool the agents know best and that the compiler
checks furthest.

## Decision

### How the pieces fit

```mermaid
flowchart LR
  subgraph laptop["At build time (Node.js, on the laptop)"]
    src["src/*.tsx<br/>TypeScript"] --> vite["Vite"]
    openapi["openapi.json"] --> orval["orval"] --> src
    vite --> dist["dist/<br/>HTML, JS, CSS"]
  end
  subgraph browser["At run time (the user's browser)"]
    react["React draws the screens"]
    router["Router: URL to screen"] --> react
    query["Query: cache of the API"] --> react
  end
  dist -- static host --> browser
  query -- HTTPS --> api["MuseFlow API"]
```

Node.js only runs the tools. Nothing of it reaches production: the host serves files, like nginx serves a `static/`
folder.

### What the app is made of

| Piece | Choice | What it does | In your world |
|---|---|---|---|
| Language | **TypeScript 7**, strict | JavaScript with types, checked then erased | Python with mypy `--strict` |
| Screens | **React 19** | A function takes data and returns what to show; React updates the page when the data changes | A Jinja template that renders itself again whenever its context changes |
| URLs | **TanStack Router** | One file per screen; the path, its parameters and its filters are typed | FastAPI's routes, with typed path and query parameters |
| API data | **TanStack Query** | Fetches, caches, retries, polls a job until it ends | A Redis cache in front of a repository, with a TTL and invalidation |
| API client | **orval** | Generates types, calls and test mocks from `openapi.json` | The Pydantic models, produced in the other direction |
| Languages | **i18next** | One JSON file per language, looked up by key | gettext and its `.po` files |
| Style | **Tailwind CSS 4** | Short class names, compiled to one plain CSS file | No real equivalent: a fixed vocabulary of styles, so that agents do not each invent their own |
| Font | **Figtree**, served by the app | The font of the accepted design (ticket 0003) | |

### What builds and checks it

| Piece | Choice | In your world |
|---|---|---|
| Packages, and Node.js itself | **pnpm 12**, Node.js 26 LTS | uv, which also installs Python |
| Build and local server | **Vite 8** | `uvicorn --reload`, plus a build step |
| Lint, and format | **Oxlint** (with types) and **Oxfmt** | `ruff check` and `ruff format` |
| Unit tests | **Vitest**, Testing Library, a simulated browser (jsdom) | pytest |
| Mocked API | **MSW**, fed by orval's mocks | respx |
| End-to-end tests | **Playwright** | pytest driving a real browser |

TanStack Query, orval, MSW and Playwright are installed by the ticket that first uses them (0007 to 0009).

### Why these ones
- **React.** The largest ecosystem and the framework the agents write best. Vue and Svelte are as capable; neither
  removes a constraint listed above.
- **TanStack Router over React Router.** A link to a screen that does not exist fails `make lint`, and so does a wrong
  filter in a URL. The screen files are read by a plugin that writes `src/routeTree.gen.ts`: generated, never edited.
- **orval.** Two better-known generators (`openapi-typescript`, `hey-api`) crash with TypeScript 7, tried on
  our own schema; the first one went into maintenance mode in November 2026. orval generated the client of the 45 paths at
  `3eab9c22`.
- **Oxlint over ESLint.** `typescript-eslint` does not support TypeScript 7 yet. Oxlint runs its rules that need the types
  (a forgotten `await`, for one) and lints this repository in milliseconds, which matters in a hook run on each edit.
- **No component library** (buttons, dialogs). The browser's own `<dialog>`, `<button>` and `<input>` first; a library
  comes with the first need they do not cover, checked against the CSP, since several inject inline styles.
- **No global state library** either: what comes from the API lives in TanStack Query, what must survive a reload lives in
  the URL, the rest stays in its component.

### Rules
- `pnpm-lock.yaml` fixes every version; `make install` installs exactly that and fails if the manifest disagrees.
- pnpm's default protections stay on: no dependency runs a build script unless `pnpm-workspace.yaml` lists it with a reason
  (none does today), and a version less than 24 hours old is passed over. The second is a preference, not a lock: pnpm takes
  a recent version when no older one fits the range.
- Some packages ship instructions for coding agents. None is linked: `AGENTS.md` is the only source of instructions.

### Checked on the scaffold
- The production build runs under the CSP of ADR 0006 without a violation (headless Chrome, a throwaway local server; the
  permanent test is ticket 0010). `make run` is not under that CSP: Vite's live reload needs inline scripts.
- An unknown translation key, a link to an unknown screen, a forgotten `await` and a badly formatted file each fail
  `make lint`; a wrong text fails `make test`.
- The shell weighs 114 kB of compressed JavaScript, nearly all of it React, the router and i18next.
- **Not tried:** wrapping as a mobile app. Capacitor asks for a `package.json`, a folder of built files and an
  `index.html` with a `<head>`, which the build has; the proof is the mobile epic's.

## Alternatives
- **Next.js, or any framework with its own server:** pages rendered on a server, good for search engines. Every screen here
  sits behind a login, and ADR 0006 wants static files: a server to host for nothing.
- **HTMX with server-side templates:** the closest to a Python developer, but the pages would live in the backend, with no
  mobile app to wrap.
- **React Native or Flutter:** ruled out by ADR 0002.
- **Svelte:** less code and smaller files. The agents know it less, and fewer libraries exist for it.
- **TypeScript 6 with ESLint:** the older, wider ecosystem. It means starting on a version to migrate away from.
- **Biome** for lint and format: one tool instead of two. It does not use the TypeScript compiler, so its rules that need
  types are its own approximation.

## Consequences
- TypeScript 7 is recent: a tool that relies on the old compiler's API does not work. Each new development tool is tried
  before it is adopted.
- Oxfmt is still in version 0: an update may reformat files. Replacing it by Prettier, whose style it follows, is cheap.
- Vite, Vitest, Oxlint and Oxfmt come from the same company, VoidZero: consistent, and a dependency on it. All are open
  source.
- Replacing React means rewriting the app. Replacing any other line of the tables is a ticket.
