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

## How to test by hand
`pnpm qa` (the data is thrown away; logs: `pnpm qa:logs`). Account: `ada@example.com`, with the password `pnpm qa` gives.

1. Log in. In another terminal, `docker stop museflow-e2e-worker-batch-1`: the import will wait.
2. "I have my Spotify file", choose `.e2e/museflow/e2e/assets/streaming-history.zip`, then "Continue". "Your history is
   being imported", "Waiting to start", and a bar with no end.
3. `docker start museflow-e2e-worker-batch-1`, and press "Rate" at once. Within seconds, a dot shows on Discover.
4. Open Discover: "… tracks found", the history ticked, the profile next. The dot is gone. Reload: the same.
5. For a failure: `cd /tmp && echo broken > Streaming_History_Audio_0.json && python3 -m zipfile -c broken.zip Streaming_History_Audio_0.json`.
   Open `/import`, choose `/tmp/broken.zip`, "Continue": "Your history was not imported", why, and "Start again".
