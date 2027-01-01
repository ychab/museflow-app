---
id: "0060"
title: "The Account of the first journey"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0044", "0050"]
decisions: []
---

## Context
The Account holds an email and a logout. The journey needs three more lines; the settings come with the epic of the account.

Since 0027, the content of a screen is centred in the height on a wide screen, but not the Account's: its logout takes the
free room and stays at the very bottom. To check here, in the frame of 0046.

Wireframe: [`D-Compte`](wireframes/D-Compte.dc.html), without the theme, the way to rate nor the language. The notifications come
with 0018.

Since 0051, Discover shows the latest import: after a second one that fails, the first step no longer says that the history is
there. To settle here, with "My history".

## Plan
1. "My history", which leads to `/import`. No figure: no route gives how many tracks the user has.
2. "Spotify", with the day it was connected, which leads to `/connect`.
3. "Your data", which leads to `/privacy` (0044).
4. The budget and its link, as drawn. The logout stays at the bottom.

## Done when
- An e2e test imports the history a second time from the Account.
- Unit tests: the date in the three languages.
