---
title: "0005. Test strategy: e2e on the real stack, unit tests on a mocked API, 100% coverage"
---

- **Status:** Accepted
- **Date:** 2026-12-04
- **Decided by:** owner
- **Amended:** 2026-12-28 by the owner (ticket 0015): a helper may play a gesture of the user

## Context
Agents write all the code; the owner cannot review JavaScript line by line. Tests are what proves the app works, and
the contract with the users, as in the backend (`tests/AGENTS.md` there). The riskiest parts are integration ones:
token refresh, CORS, the links sent by email, uploads, background jobs and their polling, rate limits.

## Decision
- **End-to-end tests** cover every user journey's happy path, in a real browser, against the **real MuseFlow stack**
  (API, workers, PostgreSQL, Redis, RabbitMQ) at the pinned SHA (ADR 0004), with **Spotify and OpenRouter replaced by
  the backend's WireMock stubs**, and the emails caught by its **Mailpit**, where the tests read the links a user
  would click. No paid call, no real email, ever. They run at desktop and mobile sizes.
- **Unit and component tests** fill the gaps: error states, edge cases, branches the e2e tests cannot reach cheaply.
  They run against a mocked API built from `openapi.json`. They never repeat a happy path an e2e test covers.
- **100% branch coverage** on the whole suite is a gate: a ticket with less is not done.
- Tests read plainly: arrange / act / assert, no helper hiding the act or the assertion. One exception: a gesture of the
  user (`logIn`), its values given by the test.

## Alternatives
- **A mocked API everywhere**: fast, no Docker, but it only tests our reading of the contract; the integration bugs
  listed above would pass.
- **The real stack only at the end of a wave**: a faster loop, but integration bugs found late, after code piled up
  on them.

## Consequences
- The loop needs Docker to start the backend stack (ADR 0010), and e2e runs take minutes: they run once per ticket,
  after the fast gates.
- A WireMock stub the app needs but the backend lacks is a backend ticket, not a workaround in the app.
- Coverage of the e2e and the unit tests is merged into one report.
