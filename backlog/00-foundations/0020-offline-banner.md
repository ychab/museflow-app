---
id: "0020"
title: "Offline banner"
epic: 00-foundations
status: in_progress
owner_only: false
depends_on: ["0009"]
decisions: []
---

## Context
ADR 0015: offline shows as a banner at the top, gone when the network is back. Since ticket 0009, a call that gets no answer
says "We cannot reach MuseFlow" in the error block, where the user acted. Nothing shows before they act.

## Plan
1. A banner in the root route, from the browser's `online` and `offline` events, in the three languages.
2. The error block stays for an API out of reach while the device has a network.

## Done when
- An e2e test cuts the network (`context.setOffline`), sees the banner, restores it, and sees it go.
