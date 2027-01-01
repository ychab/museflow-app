---
id: "0046"
title: "The four entries and the frame of the screens"
epic: 01-walking-skeleton
status: review
owner_only: false
depends_on: ["0027"]
decisions: []
---

## Context
Behind the login, the app is an empty shell with a link to the Account. ADR 0015 gives it its entries: a bar at the bottom on the
phone, a left column on the desktop. Discover, Rate, Profile and Account for now: Stats comes with its screen (the owner,
2027-01-01).

Wireframes: [`V1-AccueilDepart`](wireframes/V1-AccueilDepart.dc.html) for the bar, without its Stats entry;
[`V1-DepartBureau`](wireframes/V1-DepartBureau.dc.html) for the column; [`V1-NoterVide`](wireframes/V1-NoterVide.dc.html),
[`V1-ProfilVide`](wireframes/V1-ProfilVide.dc.html) for the empty screens.

## Plan
1. The frame of every logged-in screen: the bar or the column, the current entry marked, the back link of a screen below an entry.
   On the desktop, a form keeps the phone's column, centred beside the menu.
2. `/rate` and `/profile` with their empty screens, whose button leads to the one next step. Until the import exists (0050), it
   leads to Discover.
3. The Account moves into the frame and loses its link back to Discover.
4. The screens of a logged-out user, and the address the app does not know, stay without the entries.

## Done when
- An e2e test goes through the four entries at the phone's size and at the desktop's, with the keyboard too, and the current one is
  announced.
- A reload on each entry keeps the screen.
- No Stats entry shows.

## Review

Reviewed against `origin/wave/1`. No finding needs a decision of the owner. The fixes did not reshape what was reviewed: no reviewer
ran twice. The gates, the build and the tests are green after the fixes.

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| Architecture | pass | 2 info | 2 |
| Security | pass | none | none |
| Tests | changes needed | 1 blocker, 3 warnings, 3 info | 6 |
| UX | changes needed | 2 warnings, 2 info | 4 |
| Docs | changes needed | 1 warning, 5 info | 6 |

| Reviewer | Severity | Where | Finding | Done |
|---|---|---|---|---|
| Tests | blocker | `tests/e2e/auth.test.ts` | "logs in again" was true before the login: both screens show the tagline | asserts the title of Discover and `/` |
| Tests | warning | `tests/e2e/entries.test.ts` | a column on the right passed as "on the left" | left edge and width of the menu asserted |
| Tests | warning | `tests/e2e/entries.test.ts` | the keyboard did not open every entry | the four are opened |
| Tests | warning | `tests/unit/entries.test.tsx` | a test repeated an e2e happy path | removed |
| UX | warning | `ui/AppFrame.tsx` | no safe area: home indicator and notch over the entries | insets added; not tried on a device, no test can see them |
| UX | warning | `en.json`, `es.json` | the text of the empty Rate screen copied the French | rewritten |
| Docs | warning | `docs/product/index.md` | the Account was said to be empty | corrected |
| Tests | info | `tests/unit/entries.test.tsx` | Discover and Account not checked in French and Spanish | test of the menu in the three languages |
| Tests | info | `src/styles.css` | nothing failed without the room under the focus | e2e test on a short window, seen to fail without it |
| Tests | info | `tests/e2e/entries.test.ts` | each size runs twice, once per project | rejected, below |
| UX | info | `ui/AppFrame.tsx` | the focus outline was cut off by the edges of the phone | drawn inside on the bar |
| UX | info | `ui/EmptyState.tsx` | icon smaller than in the wireframes | 32 px |
| Architecture, Docs | info | `ui/AppFrame.tsx` | the comment promised every screen below an entry keeps it marked | narrowed, and noted in 0047 |
| Architecture | info | `ui/Screen.tsx` | the comment no longer covered the screens in the frame | reworded |
| Docs | info | `docs/technical/canonical-feature.md` | a screen such as `/profile/build` would not show | said how to name the routes |
| Docs | info | `docs/concepts/screens.md` | the parent route was not explained | section added |
| Docs | info | `docs/product/try-it.md` | the keyboard step did not say where the focus starts | said |
| Docs | info | `docs/product/index.md` | literal `\n` in the page | real line breaks |

**Rejected:** limiting the sizes of `entries.test.ts` to one project. The reviewer says itself it is no violation:
`login-layout.test.ts` sets its sizes the same way, the named sizes read as what **Done when** asks, and the cost is a few seconds.

**Choices of the owner:** none now. ADR 0015 puts `/profile/build` below both Discover and `/profiles`: which entry it keeps marked
is for 0052, from its wireframes or a decision.

## How to test by hand

`pnpm qa`, then `http://127.0.0.1:3000`, `ada@example.com` / `fictional-password`. No email is needed; logs: `pnpm qa:logs`.

1. Log in, then narrow the window to a phone (F12, device toolbar): Discover, Rate, Profile and Account in a bar at the bottom.
2. Widen it: the same four in a column on the left, the screen centred beside it.
3. Open each entry, then reload: the same screen, its entry marked.
4. Open Rate, then Profile: each says what will be there and what is missing; "Import my history" leads to Discover for now.
5. On a screen just opened, press Shift+Tab from its title: a visible outline on each entry, and Enter opens it.
6. On an iPhone, if one can reach the app: the bar stays above the home indicator.
