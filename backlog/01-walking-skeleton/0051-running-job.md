---
id: "0051"
title: "Follow a running job"
epic: 01-walking-skeleton
status: review
owner_only: false
depends_on: ["0050"]
decisions: []
---

## Context
The second hard pattern: a job that takes minutes, which nobody waits for (ADR 0015). Built on the import; the profile and the
playlist use it next.

Wireframes: [`V1-AccueilImport`](wireframes/V1-AccueilImport.dc.html), [`V1-AccueilImporte`](wireframes/V1-AccueilImporte.dc.html).

## Plan
1. One hook reads a job at the pace of the API's `Retry-After`, stops when it ends, rests when the tab is hidden and catches up when
   it is back.
2. The step of the card on Discover: a bar with its count when the API gives one, a bar with no end otherwise, the step in words.
   Never a time left.
3. Done: what was found, from the result of the job ("3 214 tracks"); without the job, no figure, as no route counts the tracks. The
   next step opens.
4. Failed: why, in the same place, with "Start again", or the date when the API gives one (`retry_at`).
5. A job found again after a reload or on another device, from `GET /jobs`.
6. A badge on the entry concerned when a job ends while the user is elsewhere in the app, gone once seen.

7. When a job ends, the budget is read again (left by 0047): invalidate the query `["budget"]`. When it is an import, the
   query `["history"]` too (left by 0049): the upload only queues the job, so the tracks come when it ends.

## Done when
- The budget in sight changes when a job ends, without a reload.
- An e2e test starts an import, leaves Discover, comes back and sees it done, without a reload.
- Unit tests: a failure with and without a date, a job still waiting to start, an unknown step, the pace of `Retry-After`.
- The progress is announced without repeating itself at each reading.

## Choices made
- **The pace** is read from `GET /jobs/{id}`, the only read that sends `Retry-After`. One follower per running job, in the
  frame of the screens, writes what it reads into the list of `GET /jobs` (`api/jobs.ts`), which the screens read.
- **For 0052 and 0054:** `features/jobs/` already follows every kind of job, marks its entry and reads the budget again.
  A screen reads `jobsQuery` in its own `data/`; `ui/ProgressBar.tsx` is the bar.
- **The mark** is on the entry of what the job makes: Profile for a profile, Discover for the rest. It is kept while the
  app is open: a job that ended while it was closed marks nothing.
- **No "Build my profile" button** once imported: its screen comes with 0052. The tagline Discover showed is gone.
- **A failed import** offers "Start again", which leads to `/import`: the app does not keep the file.
- **An import that finds no track** is said on Discover, above the usual buttons, or a new user would see the first day again.
- **The marks are in the query cache**, though no API gives them: both frames share them, and a change of session empties it.

## How to test by hand
`pnpm qa` (the data is thrown away; logs: `pnpm qa:logs`). Account: `ada@example.com`, with the password `pnpm qa` gives.

1. Log in. In another terminal, `docker stop museflow-e2e-worker-batch-1`: the import will wait.
2. "I have my Spotify file", choose `.e2e/museflow/e2e/assets/streaming-history.zip`, then "Continue". "Your history is
   being imported", "Waiting to start", and a bar with no end.
3. `docker start museflow-e2e-worker-batch-1`, and press "Rate" at once. Within seconds, a dot shows on Discover.
4. Open Discover: "… tracks found", the history ticked, the profile next. The dot is gone. Reload: the same.
5. For a failure: `cd /tmp && echo broken > Streaming_History_Audio_0.json && python3 -m zipfile -c broken.zip Streaming_History_Audio_0.json`.
   Open `/import`, choose `/tmp/broken.zip`, "Continue": "Your history was not imported", why, and "Start again".

## Review

Base `origin/wave/1`, five reviewers, one pass. Every BLOCKER and WARNING is fixed.

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| architecture | changes needed | 3 WARNING, 3 INFO | 3 WARNING, 1 INFO |
| security | changes needed | 1 WARNING | 1 |
| test | changes needed | 1 BLOCKER, 7 WARNING, 3 INFO | 1 BLOCKER, 7 WARNING, 1 INFO |
| ux | changes needed | 5 WARNING, 2 INFO | 5 WARNING, 1 INFO |
| docs | changes needed | 1 WARNING, 5 INFO | 1 WARNING, 5 INFO |

| Severity | Found by | Finding | Done |
|---|---|---|---|
| BLOCKER | test | "already over when the app opens marks nothing" asserted before the jobs were read | waits for the list to be read |
| WARNING | security, architecture | a mark already shown stayed for the next account (`JobsWatcher.tsx`) | marks in the cache, test |
| WARNING | architecture | a mark was lost between the frames of `/_app` and `/privacy` | same, test |
| WARNING | architecture | `DiscoverScreen.tsx` decided what the data means | `discover/data/useFirstSteps.ts` |
| WARNING | ux | the mark under 3:1 on the selected entry of a wide screen | takes the text colour there |
| WARNING | ux | `history_invalid_format` asked for a new file with no way to get one | "How do I get it?" under the reason |
| WARNING | ux | "1 tracks saved": the plural followed the total | follows the number done |
| WARNING | ux | an import done with no track brought back the first day as if nothing was sent | says so, test |
| WARNING | ux | Spanish "a las 1:30" | time in brackets |
| WARNING | test | six tests that could pass with a bug, or did not cover a case (account switch, fixed wait, mark gone, failure while followed, announcement, jobs unread with a history) | rewritten or added |
| WARNING | test | `serveImport` hid the shares of the budget | set by the test |
| WARNING | docs | `product/index.md` said the steps go once there is a history | rewritten |
| INFO | ux | a mark came silently for a screen reader | a hidden live region in the frame |
| INFO | architecture | the wait of the mutation for `GET /jobs` was not explained | comment |
| INFO | test | the date of a retry asserted up to "at" only | time and reason asserted |
| INFO | docs | mark lost on reload, 20 latest jobs, account to use, push not built, link on the cache | fixed |

### Rejected findings
- **architecture, INFO**: share the announcement of `FirstSteps.tsx` and `ImportScreen.tsx` in `ui/`. What they share is one
  `<output>`; what they say differs. To see again with the second job, 0052.
- **architecture, INFO**: a failed second import hides the history already there. Nothing leads to a second import before
  0060, where it is noted.
- **test, INFO**: see the import under way on Discover in the e2e test. The job may end while Discover is open, which marks
  nothing: the test would fail at random.
- **test, INFO**: check in e2e that `Retry-After` can be read. The backend exposes it by default
  (`BACKEND_CORS_EXPOSE_HEADERS`, at the pinned commit).
- **ux, INFO**: a reason saying "try again" above a later date. At the pinned commit, only a refusal with a known end carries
  `retry_at`, which an import does not meet. To see again with 0052.

No reviewer ran a second time: the fixes are local, and held by the tests and the gates. No finding needs a decision of the
owner.

Seen during the gates: `connect.test.ts`, "refuses at Spotify", failed in two runs on mobile on a race of the accessibility
check, then passed: ticket 0068.
