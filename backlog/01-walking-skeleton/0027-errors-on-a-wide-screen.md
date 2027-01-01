---
id: "0027"
title: "Where an error shows on a wide screen"
epic: 01-walking-skeleton
status: in_progress
owner_only: false
depends_on: ["0009"]
decisions: []
---

## Context
The owner, trying the login on a desktop screen in portrait: the error shows at the very bottom, far from the fields. The
phone's layout pins the action at the bottom, and the error comes with it (ADR 0015). He expects messages at the same place on
every screen. Not urgent: to look at again in landscape, with the wide layout of wave 1.

**Agreed on 2027-01-01**, and written in ADR 0015: on a wide screen, the button sits right under the fields and the error right
above the button, the whole centred in the height. The phone keeps its button at the bottom. Wireframes:
[`V1-ErreurPaysage`](wireframes/V1-ErreurPaysage.dc.html), [`V1-ErreurPortrait`](wireframes/V1-ErreurPortrait.dc.html),
[`V1-ImporterBureau`](wireframes/V1-ImporterBureau.dc.html).

## Plan
1. The shared frame and form (`src/ui/Screen.tsx`, `src/ui/Form.tsx`) follow it, so that every form does.
2. The screens that exist (login, registration, mailbox, choice of the password) are checked in landscape and in portrait.

## Done when
- At 1344 x 800 and at 900 x 1344, an e2e test refuses a login and finds the error between the last field and the button.
- On a phone, nothing moved.
