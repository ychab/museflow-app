---
id: "0020"
title: "Offline banner"
epic: 00-foundations
status: review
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

## Review
Against `origin/wave/0`. After the fixes, `pnpm check`, `pnpm build` and `pnpm test` are green. No second round: no fix
reshaped what was reviewed.

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| architecture | pass | none | - |
| security | pass | none | - |
| test | changes needed | 1 warning, 2 info | 3 |
| ux | changes needed | 1 warning, 1 info | 1 |
| docs | changes needed | 1 warning, 3 info | 4 |

| Reviewer | Severity | Where | Finding | Outcome |
|---|---|---|---|---|
| test | warning | `tests/e2e/offline.test.ts` | "in the viewport" did not prove "at the top" | fixed: the position is asserted, also after a scroll |
| ux | warning | `src/ui/OfflineBanner.tsx` | the sticky banner could cover the focused field | fixed: `scroll-padding-top` in `src/styles.css`; the e2e test fails without it |
| docs | warning | `docs/concepts/screens.md` | `useSyncExternalStore` was not explained | fixed |
| test | info | `tests/unit/auth/login.test.tsx` | no proof the banner stays away when only the API is out of reach | fixed |
| test | info | `tests/e2e/offline.test.ts` | the live region was not tested | fixed |
| docs | info | `docs/product/index.md` | the limit of ticket 0039 was not said | fixed |
| docs | info | ticket 0039 | the router reloads only the first time | fixed |
| docs | info | `docs/concepts/single-page-app.md` | the diagram shows no download of a screen's code | fixed: added to the plan of ticket 0039 |
| ux | info | `src/ui/OfflineBanner.tsx` | a screen reader may not announce a banner already there at the start | rejected, below |

No finding is about a choice that is the owner's.

### Rejected findings
- **A banner present at the start may not be announced** (ux, info). The app has no service worker, so it cannot be opened
  offline: this needs the network to drop while the app loads. The reviewer could not settle it by reading, and no screen
  reader can be run here. Worth trying again once the app is installable (ADR 0014).

### How to test by hand
1. `pnpm qa`, then open `http://127.0.0.1:3000/login`. No account nor email is needed.
2. F12, Network, "Offline": a banner at the top says you are offline.
3. Choose "No throttling" again: the banner goes.
4. At the end, `pnpm qa:down`.
