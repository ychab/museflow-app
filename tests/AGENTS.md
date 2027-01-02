# Testing guidelines

The tests are the **contract with the users**, and the only code the owner really reads: to him they are the
specification of the app. Write each one for a reader who knows no JavaScript. The strategy is
[ADR 0005](../docs/adr/0005-test-strategy.md); the canonical files are `e2e/auth.test.ts` and `unit/account.test.tsx`.

## What to test, and where
- **E2E first:** each journey has its happy path in `e2e/`, on the real stack.
- **Unit tests fill the gaps:** errors, edge cases, branches an e2e test can't reach cheaply. Never a happy path that an e2e
  test already walks, nor the behaviour of a library.
- **An error goes where it can be trusted:** one the app only has to show (a refusal, a cut network) in a unit test, with a mocked
  answer; one that rests on how the API behaves (a refresh token sent twice) in an e2e test, as a mock would only repeat
  what we believe.
- **100% branch coverage**, both suites added up. It says that a line ran, not that a test checks it: ask which bug would
  leave the test green.

## A test reads as a specification
- **Its name is a sentence** on what the user lives, never on the code: "a logout does not wait for an API that never answers".
- **Arrange, act, assert**, a blank line between them, top to bottom. Plain over DRY: a repetition costs less than an
  indirection.
- **A helper may play a gesture of the user**, named after it, its values given by the test:
  `await logIn({ email: "ada@example.com", password: "a-password" })`. It never holds an assertion, a condition, nor a value the
  test checks later. Other helpers only arrange.
- **As the user sees it:** find an element by its role, label or text, never by a class or a test id; assert what is on
  the screen before what is in the storage or in a call.
- **The cases of one rule** are the rows of a `test.each`, and the name says which row. An assertion in a loop has a message that
  names the item.
- **The test sets every value it checks**, never a generated one.
- **A technical trick has a comment** that says what it stands for in real life ("as a slow loading would").
- One file per screen or journey; `unit/api/` has one per module.

## Solid
- **Never a fixed wait:** wait for what the user would see, or hold an answer with `deferred()` (`unit/deferred.ts`).
  To prove that the screen does not change, wait for the end of the sending, as `unit/auth/login.test.tsx` does.
- **In an e2e test, wait for the next screen's title** before filling a field that both screens have.
- **Mock the API, never our own hooks nor components.** A spy is for what a test can't provoke (a clock, a slow router).
- Each test stands alone: no order between them, no shared account.
- **The accessibility check may refuse a control half hidden by the phone's bottom bar** (its rule `target-size`), though
  a scroll would free it: on a long screen, give the test another height, with a comment.
- A failing test is fixed in the test, unless the source is wrong: then fix the source on purpose, and say so.
- Fictional data only. No paid call, ever.

## Unit tests
`pnpm test:unit`. `openApp("/login")` opens the app at an address.
`serve(defineFixture("playlistGet", { title: "…" }))` answers a call, in the shape of the API's schema; a call nobody answers fails
the test, but five that `tests/unit/api/server.ts` answers: the account, with Spotify connected, the AI budget, uncapped,
the jobs, the taste profiles and the tracks of the history, none yet. A test serves something else when it needs to.

## E2E tests
- `pnpm test:e2e` starts the backend's offline stack at `api/BACKEND_SHA`, from a copy in `.e2e/`, and stops it. While you
  work, `KEEP_STACK=1 pnpm test:e2e` leaves it running and `pnpm qa:down` stops it. Port 3000 must be free: stop `pnpm dev`
  first.
- **Import `test` from `e2e/test.ts`, never from Playwright:** without it, the coverage is lost, and so are the checks of the
  Content-Security-Policy and of the accessibility.
- **An account comes from `createAccount()`:** the API sends 5 emails an hour, so only the registration journey registers, and
  a stack kept running takes it twice.
- `./scripts/backend.sh e2e-enrich` tags the tracks of the fictional history, once a test has imported it.
