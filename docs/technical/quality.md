---
title: "Quality and tests"
---

The owner does not review the JavaScript line by line. These checks are what he trusts instead: each one was seen failing on
a mistake made on purpose before it was declared good.

## What stops a mistake

| Mistake | Stopped by | Command |
|---|---|---|
| A wrong type, a link to a screen that does not exist, an unknown translation key | the TypeScript compiler | `pnpm check` |
| A forgotten `await`, a text written outside the translations, HTML built from a string | Oxlint | `pnpm check` |
| A button that calls the API, a feature that imports another, a file nothing uses | dependency-cruiser | `pnpm check` |
| A dependency, a file or an export that nothing uses | knip | `pnpm check` |
| Generated code edited by hand, a new backend commit without its sync | a second generation, compared | `pnpm check` |
| A broken link or anchor in these docs | the build of the site, which checks each one | `pnpm check` |
| A text missing in one language, a language the API has and the app lacks | unit tests | `pnpm test:unit` |
| A call to the API that the test did not plan | the mocked API | `pnpm test:unit` |
| A script or a server the security policy does not allow | the browser, on every page of every e2e test | `pnpm test:e2e` |
| A contrast too low, a field without a label, headings out of order | [axe and a rule of ours](../concepts/accessibility.md), light and dark | `pnpm test:e2e` |
| Code that no test runs | the merged coverage, at 100% | `pnpm test` |

`pnpm check` runs before each commit. Each file an agent edits is formatted and linted at once.

## What the tools cannot see

A tool knows that a button exists, not that its text is clear. Once the checks are green, five AI reviewers read the change.
Each starts with no memory of the session that wrote it, and can only read.

| Reviewer | Its question |
|---|---|
| Architecture | Does it follow the reference feature, and did an agent decide in the owner's place? |
| Security | What can a hostile link, a track name or the next user of the device obtain? |
| Tests | Which bug would leave this test green? |
| Screens | Can everyone use it, on a phone, with a keyboard, in the three languages? |
| Documentation | Is the page true, and clear to a backend developer? |

`scripts/reviewers.sh` picks them from the changed files, so nobody can skip one. The author fixes what they find; a finding it
rejects is written in the pull request, for the owner. Each reviewer was seen finding a flaw planted for it (ticket 0013).

## On GitHub

A machine can lie: a tool installed by hand, a file never committed. So GitHub runs it all again from nothing, on each pull
request to `main` and each merge (`.github/workflows/ci.yml`): `pnpm check`, the production build, then `pnpm test` with the
backend's whole stack. A change of the docs alone skips it: the docs have their own workflow.

- **A failed browser test** leaves its report on the run, under `e2e-report`: `pnpm exec playwright show-report <folder>`
  replays it step by step.
- **Codecov** shows the coverage of each pull request. The 100% is checked by `pnpm test`, not by Codecov.
- **Renovate** opens the updates of the dependencies. It merges the minor ones and those of the test tools once the checks
  are green; the owner decides on the other major ones (ADR 0018).

## Two suites, one coverage

```mermaid
flowchart LR
  src["src/<br/>the code as written"] --> unit["Unit tests<br/>a simulated browser, a mocked API"]
  src --> e2e["E2E tests<br/>a real browser, the real API"]
  sha["api/BACKEND_SHA"] --> stack["The backend's stack<br/>PostgreSQL, workers, WireMock, Mailpit"] --> e2e
  unit --> sum["Coverage added up<br/>100% or it fails"]
  e2e --> sum
```

- **E2E tests** walk the journeys on the real backend, at the commit the app targets. WireMock plays Spotify and
  OpenRouter: nothing is paid, nothing leaves the machine. They run at the size of a desktop and of a phone, both in
  Chromium; Safari's engine is not tested.
- **Unit tests** cover what is hard to provoke for real: errors, edge cases.
- **The coverage counts the source as written**, with the same counters in both suites. Counted on compiled code, the two
  reports named slightly different positions, and a branch covered half by each never reached 100%.
