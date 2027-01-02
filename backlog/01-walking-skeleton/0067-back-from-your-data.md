---
id: "0067"
title: "Come back from \"Your data\" to the screen that led there"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0050"]
decisions: []
---

## Context
Logged in, "Your data" always leads back to the Account (0044). Since 0050, the import links to it too: its back link then
names a screen the user did not come from (ADR 0015).

## Plan
1. The back link of `/privacy` leads to the import when the user came from there, and survives a reload.

## Done when
- A unit test: from the import, then from the Account, the back link names where it goes.
