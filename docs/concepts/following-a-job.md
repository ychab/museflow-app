---
title: "Following a job"
---

The API answers `202` to a long work and gives a job to read: you know this part. What is less obvious is how a browser
reads it without anyone writing a loop.

## A cache that reads again

The app keeps what it read from the API in a cache ([TanStack Query](screens.md#data-from-the-api)), under a key: `["jobs"]` for the list of the jobs. A
screen does not call the API: it subscribes to a key. It draws again when the value changes, and several screens that
subscribe to one key share one call.

```mermaid
flowchart LR
  list["GET /jobs"] --> cache["The cache<br/>[jobs]"]
  one["GET /jobs/{id}<br/>at the pace of Retry-After"] -- writes the job into --> cache
  cache --> card["The card on Discover"]
  cache --> profile["The Profile screen"]
  cache --> dot["The dot on an entry"]
  cache --> making["The screen of a playlist being made"]
```

- A **follower** reads each running job, with a delay between two readings that the answer gives (`Retry-After`). It is
  in the frame of the screens, so it goes on whatever screen is open. It writes what it read into the list.
- The card, the Profile screen and the dot only read the list.
- The screen of a playlist being made reads it too. Its address names one job, which may be too old for the list, or
  asked for while the list cannot be read: that job is then read alone, at the same pace, until it ends.
- An ended job has no follower. The cache is then told that the budget is out of date. So are the tracks after an import,
  and the profiles after a build: whatever shows them reads them again.

## A hidden tab

A browser tells a page when its tab is hidden (`visibilityState`). The cache stops its timers then, and reads at once when
the tab is back: a phone left in a pocket costs no call. It is not a background task: closed, the app reads nothing, and
only a push notification, not built yet, will tell the user
([ADR 0014](../adr/0014-installable-app-and-push.md)).

## What a screen reader hears

A screen reader announces what changes in a region marked as live. The counts change at each reading, so they are not in
it: a hidden region says the step, then each quarter of the count of an import or each era of a
build, then how it ended.
