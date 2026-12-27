---
id: "0002"
title: After a logout, does the next login open the screen that was asked for?
kind: ux
raised_by: "0013"
blocks: ["0025"]
---

## Context
ADR 0015: a logged-out user who opens a screen logs in, then lands on it. The code makes an exception after a logout, until
the page is reloaded: the next login opens Discover, as the next user of the device may be someone else.

## Options
**A. Keep the exception,** and write it in ADR 0015. After a logout, everyone starts from Discover.

**B. Remove it.** After a logout from the account, the next login lands on the account, even for another user, who sees their
own data only.

## Recommendation
A: a logout means "I am done"; starting again from the beginning is what a user expects.

## Answer
2026-12-27: A. After a logout, everyone starts from Discover: with so few screens, remembering the former one is not worth it.
