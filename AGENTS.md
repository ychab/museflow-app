# MuseFlow App agent guidelines

The instruction file for coding agents, with [`tests/AGENTS.md`](tests/AGENTS.md) for the tests. Claude Code reads them
natively: never add a `CLAUDE.md` or `CLAUDE.local.md`, which would replace them. The decisions behind these rules live in
`docs/adr/`: read the ADR a rule points to before arguing with the rule. What a tool refuses is not repeated here: read its
message.

MuseFlow App is the web client (mobile later, same repo) of the [MuseFlow API](https://github.com/ychab/museflow):
a user imports their streaming history, builds an AI taste profile, gets discovery playlists and rates tracks.

## Decision rights (ADR 0008)

| Who | Decides | How |
|-----|---------|-----|
| **The owner** | Business: what the product does, for whom, its scope and priorities | Tickets, answers in `decisions/` |
| **The owner** | Architecture: platforms, hosting, the API contract, authentication, the agent workflow | ADRs he accepts |
| **The owner** | Navigation and UX rules: the map of screens and URLs; how errors, running jobs and confirmations show | Wireframes per epic, ADRs |
| **The agent** | The stack, the code layering, the dependencies, every JavaScript and design implementation detail | An ADR for a structural choice; the code otherwise |

When a ticket leaves an owner decision open, **never settle it**: follow [Blocking decisions](#blocking-decisions).
"The ticket does not say" is not a licence to pick; "the agent knows better" is not either. A choice the owner
already made in an ADR is not reopened by a ticket: propose a new ADR that supersedes it.

## Language
Everything written for the repo is in English, whatever the conversation language: code, comments, tests, commit
messages, tickets, decisions, ADRs and docs. The UI itself speaks French, English and Spanish (ADR 0013): a new text comes in
the three languages, in `src/i18n/locales/`.
A text of the app names the music provider only when the user has to act there (connect, ask for the file, open a track);
elsewhere it says "listening history" or "music provider", even where a wireframe says Spotify.

## Stack (ADR 0016)
TypeScript, React, TanStack Router and Query, Tailwind CSS, built to static files by Vite.
- **No component library, no global state library:** the browser's own `<dialog>`, `<button>`, `<input>` first. A new
  dependency answers a need of the ticket that nothing here covers.
- **Where a value lives:** what comes from the API in TanStack Query, what must survive a reload in the URL, the rest in its
  component. Never a secret nor an email address in the URL: what must survive a reload without showing there goes in the
  browser's storage, as `features/auth/data/sentAddress.ts` does.

## Commands (ADR 0020)
`pnpm install`, `pnpm dev`, `pnpm qa`, `pnpm build`, `pnpm check` (every gate), `pnpm format`, `pnpm test`; `pnpm run` lists
them all, and they are the `scripts` of `package.json`. Always these, never the raw tools. The one exception, once on a new
clone: `pnpm exec playwright install chromium`, the browser of the tests. Never run `pnpm demo`: it is the owner's, on real
data, and paid. `pnpm dev` alone calls the same backend: use `pnpm qa`.

## Layers (ADR 0017)
`routes/` → `features/<name>/` → its `data/` → `api/`; `ui/`, `i18n/` and `lib/` serve them. `features/auth/` is the
reference: a new feature follows [its walk-through](docs/technical/canonical-feature.md), its names and its split of files.

## Screens (ADR 0011, ADR 0015)
Before a screen, read ADR 0015: the map of the URLs, and the one way to show an error, a running job, a confirmation, an
empty or a loading screen. The wireframes of the epic say the rest. A state already shown elsewhere is a component of
`src/ui/`, never done again by hand.

## Style ([the architecture reviewer](.claude/agents/architecture-reviewer.md) checks it)
- **Less is more:** the simplest code that meets the ticket. Nothing for a need nobody has yet.
- **A comment says why**, never how. A risk knowingly accepted has one on the code it concerns.

## API (ADR 0004)
`api/BACKEND_SHA` names the backend commit; `pnpm api:sync` writes `api/openapi.json`, the client
(`src/api/generated/`) and the mocks (`tests/unit/api/generated/`). An answer that is not a success throws `ApiError`:
show its `code` with `ui/ErrorBlock`.

## Testing (ADR 0005)
**Read [`tests/AGENTS.md`](tests/AGENTS.md) before writing a test**: creating a file does not load it. In short: 100%
branch coverage, the happy path of each journey end to end on the real stack, unit tests for the gaps, and tests that the owner
reads as the specification.

## Security (ADR 0006, ADR 0007)
- Tokens and passwords are never logged, never put in a URL, never shown in an error. Only `src/api/session.ts` touches the
  tokens: one refresh at a time, the latest refresh token only.
- The names of tracks and artists come from users and providers: untrusted, shown as text only.
- The Content-Security-Policy (`headers.config.ts`) is a backstop, not a licence. It opens only for a need, one source at a
  time.
- This repository is public, its tickets and its loop included. A serious flaw not fixed yet is never described in it
  (ticket, decision, ADR, commit, pull request): tell the owner in the chat, fix it, then write about it.

## Gates ([what each one stops](docs/technical/quality.md))
`pnpm check` runs before each commit, `pnpm test` before a ticket is done, and GitHub runs both again, with `pnpm build`.
`pnpm test:unit` is the quick one while you work. Change a gate in `package.json`, never in the workflow. Never silence a rule
nor exclude a file from the coverage to pass a gate: fix the code, or stop under the Dead End Protocol. A disabled rule needs a
comment that says why it is wrong there.

## Reviews (ADR 0009)
Once the gates are green, `/review` runs the reviewers of `.claude/agents/` that `scripts/reviewers.sh` names for the diff. A rule
only a reader can check goes in the reviewer that holds it; one a tool can check goes in `pnpm check`.

## Manual tests
The owner judges by using the app. Each pull request ends with a **How to test by hand** section, and so does the message that
announces it: the command that starts the app, the account and the data to use, then numbered steps, each with what he should
see. `pnpm qa` starts it, on the e2e stack, whose data is thrown away. Add the data the feature needs to `scripts/qa-data.sh`,
and say where the emails (Mailpit, `http://127.0.0.1:8035`) and the logs are (`pnpm qa:logs`). It covers what this pull request
changes and nothing else; "nothing to try" when the user sees no change.

## Workflow (ADR 0009)

```
backlog/<NN-epic>/EPIC.md            the epic: goal, scope, wireframes, done when
backlog/<NN-epic>/<NNNN>-<slug>.md   one ticket
decisions/pending/<NNNN>-<slug>.md   a question waiting for the owner
decisions/answered/<NNNN>-<slug>.md  the same, answered: the loop moves it there
waves/<N>/FEEDBACK.md                what the owner saw while testing a wave, and what each line became
STATUS.md                            what is done and what comes next (live: `pnpm loop watch`)
backlog/backend-requests.md          what the app would like changed in the API
```

- **One ticket per session.** Read the ticket, its epic, the ADRs it names, then work. Formats: `backlog/README.md`.
- **Statuses:** `todo` → `in_progress` → `review` → `done`; `blocked` when a pending decision or an unfinished
  dependency stops it. The status changes in the same commit as the code that justifies it. In the loop, a ticket in `review`
  is already counted as done in `STATUS.md`: both reach the wave together, or not at all.
- **Done** means every item of **Done when** is true, the gates are green and the reviewers passed it. A ticket that
  meets a gap outside its scope writes it as a new `todo` ticket in the same epic instead of widening itself.
- **Friction with the API** (a missing field, errors it cannot tell apart, a workaround): add an entry to
  `backlog/backend-requests.md` and open its issue on ychab/museflow, then carry on with the smallest workaround, commented
  with the entry's number. Never change the backend from this repository.
- **Remind the owner:** whenever something waits for him (a test, his notes, a command, a merge), say it at that moment, last in
  the message, with the exact commands. He forgets what he has to do by himself.
- **Waves:** the owner accepts a set of tickets (a wave), the loop runs it, then `/wave <N>` takes it to its
  merge: the report in its pull request, the owner's tests, his feedback turned into tickets (ADR 0023). Before its end,
  `/qa <N>` has him test a finished part of it, and `/pr <N>` takes that part to `main` (ADR 0028).

### Blocking decisions
An owner decision the ticket did not settle (see [Decision rights](#decision-rights-adr-0008)):
1. Write `decisions/pending/<NNNN>-<slug>.md` from `decisions/TEMPLATE.md`: the context, options A / B / C with their
   consequences, your recommendation.
2. Set the ticket to `blocked`, list the decision in its `decisions:` field; do the same for every `todo` ticket that
   depends on it.
3. Commit, and end the session. Never build on an assumed answer, not even "temporarily".

## Git (ADR 0009, ADR 0018)
- `main` only receives waves, whole or in parts (`qa/<N>-<name>`), merged by the owner, and the updates Renovate merges. A wave
  builds on `wave/<N>`; a ticket on `ticket/<NNNN>-<slug>`, branched from the wave branch and merged back by the loop when its gates and reviewers are green.
- Once the owner has merged a pull request, `/post-merge` cleans up.
- Conventional commits, scoped by theme: `feat(auth): …`, `fix(playlist): …`, `test(…)`, `docs(…)`, `chore(…)`,
  `refactor(…)`. A commit that closes a ticket ends with `Ticket: NNNN`.
- Never commit secrets, real user data (listening history, taste profiles, emails), nor a `.env`. Fixtures are
  fictional.

## The loop (ADR 0021, ADR 0022, ADR 0024, ADR 0026, ADR 0027, ADR 0029)
- `pnpm loop <NNNN>` and `pnpm loop all` are the owner's: they spend his quota, so never start one without his word for it. `pnpm loop`,
  `pnpm loop tree`, `pnpm loop watch`, `pnpm loop usage` and `pnpm loop stats` are free. After a change to `scripts/loop.sh`,
  `scripts/loop-watch.sh`, `scripts/loop-tree.sh` or `scripts/loop-stats.sh`, run `./scripts/loop-trial.sh`: a fake Claude, on the real box, for free.
- Its sessions, gates and git commands run in a micro-VM, `pnpm box`; only its script runs on the host. A host it needs goes in
  `scripts/loop-hosts.txt` with its reason, as narrow as possible. `pnpm box check` must pass after any change to the box. No
  secret goes in it.

## Documentation (ADR 0012, ADR 0019)
- A ticket is done only with its docs: a new concept a backend developer would not know gets its page under
  `docs/concepts/`, a structural choice its ADR, a user-visible change its product page and its line in
  `docs/product/try-it.md`, which the owner follows to test by hand. Docs say why; they never paraphrase the code.
- `pnpm docs:dev` shows the site. A page has its `title` in a frontmatter, not a `#` heading, and links to another by its
  relative `.md` path; a new one goes in the `sidebar` of `website/astro.config.mjs`.

## Dead End Protocol (ADR 0009)
After **3 failed attempts** at the same problem (one attempt: run → hypothesis → fix → re-run), stop. Write what was
tried, the root cause as far as known, and options A / B / C in the ticket under `## Dead end`, set it to `blocked`
and end the session.
