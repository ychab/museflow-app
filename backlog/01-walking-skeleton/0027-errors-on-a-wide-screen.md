---
id: "0027"
title: "Where an error shows on a wide screen"
epic: 01-walking-skeleton
status: review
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

## Review
Base `origin/wave/1`, each reviewer once, reading only. No blocker. No finding asks the owner for a decision. The gates are
green after the fixes (`pnpm check`, `pnpm build`, `pnpm test`).

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| architecture | pass | 1 INFO | noted in 0060 |
| security | pass | none | |
| test | changes needed | 1 WARNING, 3 INFO | 4 |
| UX | pass | 2 INFO | 1 noted in 0060 |
| docs | changes needed | 1 WARNING, 2 INFO | 3, one of them as a note in 0060 |

| Severity | Reviewer, where | Finding | What was done |
|---|---|---|---|
| WARNING | test, `login-layout.test.ts` | The covers were found by a structural selector, unexplained | Named `covers`, with why no role nor text finds them |
| WARNING | docs, `docs/product/index.md` | The product page said nothing of the wide screen | Line added |
| INFO | test, `MailboxScreen.tsx` | No test measured the mailbox on a wide screen | Test added |
| INFO | test, `login-layout.test.ts` | The phone test never showed an error | It refuses a login and finds the error above the button |
| INFO | test, `login-layout.test.ts` | The guard of `edges` was unexplained | Comment added |
| INFO | docs, `try-it.md` | "A wide window" gave no size | The ticket's two sizes |
| INFO | architecture, UX, docs, `AccountScreen.tsx` | The Account is not centred: its logout stays at the very bottom | Code unchanged, noted in 0060, which reworks the screen |
| INFO | UX, `Screen.tsx`, `Form.tsx`, `MailboxScreen.tsx` | The wide layout starts at 768 px: a narrower window keeps the button at the bottom | Rejected, below |

### Rejected findings
- **Start the wide layout at 640 px (`sm`) rather than 768 px (`md`).** Neither ADR 0015 nor the ticket gives a width, so it
  is a design detail, the agent's (`AGENTS.md`, Decision rights). `md` is kept: both sizes of **Done when** are above it.
  For the owner: an iPad mini in portrait (744 px) or half of a 1344 px window still gets the phone's layout.
