---
id: "0051"
title: "Follow a running job"
epic: 01-walking-skeleton
status: in_progress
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
