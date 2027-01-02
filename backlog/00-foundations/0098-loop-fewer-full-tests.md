---
id: "0098"
title: "Fewer full test runs"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0097"]
decisions: []
---

## Context
Asked by the owner on 2027-01-02. In a session of the loop, `pnpm test` (about 2 min 30) runs several times while the code is
still changing, then the gates of the script run it again on the commit. Waiting at the limit of the quota is fine, waiting for
tests that tell nothing new is not.

The gates do not change: the script still runs `check`, `build` and `test` on what is committed.

## Plan
1. Note the figures of `pnpm loop stats` before the change.
2. `scripts/loop-prompt.md`: while correcting, `pnpm test:unit`, or only the e2e file concerned
   (`KEEP_STACK=1 pnpm test:e2e <file>`, then `pnpm qa:down`); the full `pnpm test` once, at the end of the session, after the
   last change to the code. The same at step 4 of the `review` skill inside the loop.
3. A full run that is red is fixed with targeted runs, then run in full once more.

## Done when
- A targeted e2e run works in the box and leaves nothing running.
- After a few tickets, `pnpm loop stats` shows fewer full runs per ticket than before, and no more red gates of the script. Both
  figures are written here. If the red gates go up, the change is reverted.

## Figures
`pnpm loop stats`, medians per ticket. The rule is in `scripts/loop-prompt.md` alone: every session of the loop gets it, the
review included, while the `review` skill read in the box is the one of the wave.

| | Full test runs | Time in them | Total time of a ticket | Red gates of the script |
|---|---|---|---|---|
| Before, 2027-01-02 (up to 0061, unfinished) | 5 | 10 min | 39 min | 2 (0052, 0055, both `pnpm test`) |
| After | to fill after a few tickets | | | |

Red gates of the script are not in `events.tsv`: they were read from the transcripts of the box, as the messages that
start with "The gates of the loop are red", over the 24 tickets from 0020 to 0061.
A targeted e2e run works in the box (one file, 6 tests, 17 s), and `pnpm qa:down` leaves no container nor process.
