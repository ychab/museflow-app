---
id: "0034"
title: "A broken security policy fails a test, proved"
epic: 00-foundations
status: review
owner_only: false
depends_on: ["0010"]
decisions: []
---

## Context
Found by the test reviewer on ticket 0028. The tests of `headers.test.ts` read what the policy refused, then empty the
list: without the last assertion of the fixture in `tests/e2e/test.ts`, the whole suite stays green.

## Plan
1. A test that breaks the policy and leaves the list as it is, declared with `test.fail()`, as in `accessibility.test.ts`.

## Done when
- Removing that assertion turns a test red.

## Review
Base `origin/wave/0`.

- **test-reviewer:** PASS, no finding.
- **docs-reviewer:** changes needed, 1 warning, rejected, 0 fixed.

### Rejected findings
- **WARNING, `STATUS.md`:** 0034 is listed under "Done" while the ticket is at `review`; the reviewer would move it to "In
  review". Kept: the instructions of the loop's session say that a finished ticket goes to `review`, that `STATUS.md`
  counts it among what is done, and that only the script sets `done`, once the ticket passed.

### How to test by hand
Nothing to try: the change adds a test, the user sees no difference.
