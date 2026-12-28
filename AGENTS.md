# MuseFlow App agent guidelines

The single instruction file for coding agents. Claude Code reads it natively: never add a `CLAUDE.md` or
`CLAUDE.local.md`, which would replace it. The decisions behind these rules live in `docs/adr/`: read the ADR a rule
points to before arguing with the rule.

MuseFlow App is the web client (mobile later, same repo) of the [MuseFlow API](https://github.com/ychab/museflow):
a user imports their streaming history, builds an AI taste profile, gets discovery playlists and rates tracks.

> **Version 0.** Written at the cadrage, before any app code. The stack, the code layering and the commands are added
> by the Foundations epic (`backlog/00-foundations/`), each with its ADR.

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
messages, tickets, decisions, ADRs and docs. The UI itself speaks French, English and Spanish through i18n (ADR 0013): no
user-facing text is ever written in a component.

## Commands (ADR 0020)
`pnpm install`, `pnpm dev`, `pnpm qa`, `pnpm build`, `pnpm check` (every gate), `pnpm format`, `pnpm test`; `pnpm run` lists
them all, and they are the `scripts` of `package.json`. Always these, never the raw tools. The one exception, once on a new
clone: `pnpm exec playwright install chromium`, the browser of the tests. Never run `pnpm demo`: it is the owner's, on real data, and paid. `pnpm dev` alone calls the same backend: use `pnpm qa`. Never edit a `*.gen.ts` file nor a `generated/` folder. A dependency's build script stays blocked unless
`pnpm-workspace.yaml` allows it with its reason.

## Layers (ADR 0017)
`routes/` → `features/<name>/` → its `data/` → `api/`; `ui/`, `i18n/` and `lib/` serve them. A screen never calls the
API, a feature never imports another, only `api/` uses the network. `pnpm check` refuses the rest: read its message.

`features/auth/` is the reference: a new feature follows [its walk-through](docs/technical/canonical-feature.md).

## API (ADR 0004)
`api/BACKEND_SHA` names the backend commit; `pnpm api:sync` writes `api/openapi.json`, the client
(`src/api/generated/`) and the mocks (`tests/unit/api/generated/`). An answer that is not a success throws `ApiError`:
translate its `code` with `ui/ErrorBlock`. In a unit test, `serve(defineFixture("playlistGet", { title: "…" }))` answers a call; a call
nobody answers fails the test.

## E2E (ADR 0005)
`pnpm test:e2e` starts the backend's offline stack at `api/BACKEND_SHA`, from a copy in `.e2e/`, and stops it. While you
work, `KEEP_STACK=1 pnpm test:e2e` leaves it running, `pnpm qa:down` stops it.
`./scripts/backend.sh e2e-enrich` tags the tracks of the fictional history once a test has imported it. A test that needs an account calls `createAccount()`: the API sends 5 emails an hour, so only the registration journey
registers, and a stack kept running takes it twice. A test imports `test` from `tests/e2e/test.ts`,
never from Playwright: its coverage would be lost, and so would the check that no page breaks
the Content-Security-Policy (`headers.config.ts`), which opens only for a need, one source at a time. Port 3000 must be free: stop `pnpm dev` first.

## The loop (ADR 0022)
`pnpm loop <NNNN>` is the owner's: it spends his quota, so never start it without his word for that ticket. `pnpm loop` and
`pnpm loop status` are free. After a change to `scripts/loop.sh`, run `./scripts/loop-trial.sh`: a fake Claude, on the
real box, for free.

## The loop's box (ADR 0021)
The sessions, gates and git commands of the loop run in a micro-VM, `pnpm box`; only its script runs on the host. A host it needs goes in `scripts/loop-hosts.txt` with its reason, as narrow
as possible; `pnpm box check` must pass after any change to the box. No secret goes in it.

## Docs
`pnpm docs:dev`. The pages are in `docs/`, the site that shows them in `website/` (ADR 0019). A page starts with its `title`
in a frontmatter, not with a `#` heading, and links to another by its relative `.md` path; a new one goes in the
`sidebar` of `website/astro.config.mjs`. `pnpm check` fails on a broken link or anchor.
`.github/workflows/docs.yml` publishes the site on each push to `main`.

## Gates
`pnpm check` runs before each commit (`.githooks/`); each source file Claude edits is formatted and linted at once
(`.claude/hooks/`). `pnpm test` fails
under 100% coverage, unit and e2e added up; `pnpm test:unit` is the quick one while you work. GitHub runs `pnpm check`, `pnpm build` and `pnpm test` again on each
pull request to `main` (`.github/workflows/ci.yml`): change a gate in `package.json`, never in the workflow. Never silence a rule nor exclude a file from the coverage to pass a gate: fix the code, or stop
under the Dead End Protocol. A disabled rule needs a comment that says why it is wrong there.

## Reviews (ADR 0009)
Once the gates are green, `/review` runs the reviewers of `.claude/agents/` that `scripts/reviewers.sh` names for the diff. A rule
only a reader can check goes in the reviewer that holds it; one a tool can check goes in `pnpm check`.

## Manual tests
The owner judges by using the app. Each pull request ends with a **How to test by hand** section, and so does the message that
announces it: the command that starts the app, the account and the data to use, then numbered steps, each with what he should
see. The stack is the e2e one, whose data is thrown away: `pnpm qa` starts it. Add the data the feature needs to `scripts/qa-data.sh`, and say where the emails (Mailpit,
`http://127.0.0.1:8035`) and the logs are (`pnpm qa:logs`). It covers what this pull request changes and nothing else; "nothing to try" when the user sees no change.

## Workflow (ADR 0009)

```
backlog/<NN-epic>/EPIC.md            the epic: goal, scope, wireframes, done when
backlog/<NN-epic>/<NNNN>-<slug>.md   one ticket
decisions/pending/<NNNN>-<slug>.md   a question waiting for the owner
decisions/answered/<NNNN>-<slug>.md  the same, answered: the loop moves it there
STATUS.md                            what is done and what comes next (live: `pnpm loop status`)
backlog/backend-requests.md          what the app would like changed in the API
```

- **One ticket per session.** Read the ticket, its epic, the ADRs it names, then work. Formats: `backlog/README.md`.
- **Statuses:** `todo` → `in_progress` → `review` → `done`; `blocked` when a pending decision or an unfinished
  dependency stops it. The status changes in the same commit as the code that justifies it. In the loop, a ticket in `review` is already
  counted as done in `STATUS.md`: both reach the wave together, or not at all.
- **Done** means every item of **Done when** is true, the gates are green and the reviewers passed it. A ticket that
  meets a gap outside its scope writes it as a new `todo` ticket in the same epic instead of widening itself.
- **Friction with the API** (a missing field, errors it cannot tell apart, a workaround): add an entry to
  `backlog/backend-requests.md` and open its issue on ychab/museflow, then carry on with the smallest workaround, commented with the entry's number. Never
  change the backend from this repository.
- **Waves:** the owner accepts a set of tickets (a wave), the loop runs it, the owner demos and QAs it, then merges it.

### Blocking decisions
An owner decision the ticket did not settle (see [Decision rights](#decision-rights-adr-0008)):
1. Write `decisions/pending/<NNNN>-<slug>.md` from `decisions/TEMPLATE.md`: the context, options A / B / C with their
   consequences, your recommendation.
2. Set the ticket to `blocked`, list the decision in its `decisions:` field; do the same for every `todo` ticket that
   depends on it.
3. Commit, and end the session. Never build on an assumed answer, not even "temporarily".

## Git
- `main` only receives merged waves, by the owner, and the updates Renovate merges (ADR 0018). A wave builds on `wave/<N>`; a ticket on `ticket/<NNNN>-<slug>`,
  branched from the wave branch and merged back by the loop when its gates and reviewers are green.
- Once the owner has merged a pull request, `/post-merge` cleans up.
- Conventional commits, scoped by theme: `feat(auth): …`, `fix(playlist): …`, `test(…)`, `docs(…)`, `chore(…)`,
  `refactor(…)`. A commit that closes a ticket ends with `Ticket: NNNN`.
- Never commit secrets, real user data (listening history, taste profiles, emails), nor a `.env`. Fixtures are
  fictional.

## Testing (ADR 0005)
- **100% branch coverage**, on the whole suite.
- **E2E first, on the real stack.** Each user journey has a happy-path end-to-end test against the MuseFlow API
  running at the pinned SHA, with Spotify and OpenRouter replaced by WireMock. No paid call, ever.
- **Unit tests fill the gaps**: error states, edge cases, branches an e2e test can't reach cheaply, against a mocked
  API generated from `openapi.json`. Never a unit test that only repeats a happy path an e2e test already covers.
- **Plain over DRY**: a test reads top to bottom, arrange / act / assert. Share the arrange (factories, fixtures),
  never hide the act or the assertion behind a helper.
- A failing test is fixed in the test unless the source is wrong; then fix the source on purpose and say so.

## Security
- Tokens and passwords are never logged, never put in a URL, never shown in an error.
- No HTML built from strings, no `dangerouslySetInnerHTML`-like escape hatch: track and artist names come from users
  and providers, and are untrusted. The Content-Security-Policy (ADR 0006) is a backstop, not a licence.
- The access and refresh tokens follow ADR 0007: one refresh at a time, the latest refresh token only. Only
  `src/api/session.ts` touches them.

## Documentation (ADR 0012)
A ticket is done only with its docs: a new concept a backend developer would not know gets its page under
`docs/concepts/`, a structural choice its ADR, a user-visible change its product page and its line in `docs/product/try-it.md`, which the owner follows to test by hand. Docs say why; they never
paraphrase the code.

## Dead End Protocol
After **3 failed attempts** at the same problem (one attempt: run → hypothesis → fix → re-run), stop. Write what was
tried, the root cause as far as known, and options A / B / C in the ticket under `## Dead end`, set it to `blocked`
and end the session.
