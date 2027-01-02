---
id: "0092"
title: "The loop pauses at 60% of the 5 hours"
epic: 00-foundations
status: review
owner_only: true
depends_on: ["0089"]
decisions: []
---

## Context
Asked by the owner on 2027-01-01, during wave 1 ([ADR 0027](../../docs/adr/0027-loop-pauses-at-60-percent.md)): the loop took
the 5 hours to 94%, which left nothing to test what was done while it waited.

## Plan
1. The floor of the 5 hours goes from 80% to 60%. The week keeps its own.
2. The trial of the loop ends a ticket just above the new floor.

## Done when
- The trial of the loop passes, its case for the 5 hours included.
