---
id: "0055"
title: "The playlist"
epic: 01-walking-skeleton
status: review
owner_only: false
depends_on: ["0054"]
decisions: []
---

## Context
The playlist as the user gets it: its tracks, why they were chosen, and the way to Spotify. `GET /playlists/{id}` gives the tracks
with their scores; `GET /tracks/covers` gives the covers apart, so that the list never waits for them.

Wireframes: [`V1-PremierePlaylist`](wireframes/V1-PremierePlaylist.dc.html),
[`V1-PlaylistBureau`](wireframes/V1-PlaylistBureau.dc.html), without the scores to tap (0058), the playback (0059), nor the two
thumbs (a later wave).

## Plan
1. `/playlists/:id`: the cover, the title, how many tracks are left to rate, "Open in Spotify", "Why these tracks?", and the tracks
   with their score or "to rate".
2. A shared cover: a plain square first, then the image. Never covered, cropped, blurred nor animated (Spotify's rules, ticket
   0003). The Content-Security-Policy opens for the images of Spotify's servers only.
3. The colour of the band from the main genre of the playlist, a neutral one without it, readable in both themes.
4. The links go only to `https` addresses. The names of the tracks and of the artists are shown as text only.
5. Make typed links of the two that lead here by a plain string: `features/discover/FirstSteps.tsx` and
   `features/playlist/MakingScreen.tsx`, and drop the "not built yet" of `docs/product/`.

## Done when
- An e2e test opens the playlist made by the fake AI and sees its tracks and its reason.
- Unit tests: a playlist without a cover, covers that do not come, another user's playlist, an address that is not `https`.
- No violation of the security policy.

## Review
Base `origin/wave/1`. No pull request: this is what it would say. Severities are BLOCKER / WARNING / INFO.

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| architecture | changes needed | 0 / 2 / 4 | 6 |
| security | pass | 0 / 0 / 0 | - |
| test | changes needed | 1 / 4 / 3 | 7 |
| test, second pass on the rewritten tests | changes needed | 0 / 5 / 5 | 9 |
| UX | changes needed | 0 / 2 / 2 | 2 |
| docs | pass | 0 / 0 / 3 | 3 |

After the last fixes, which only touch tests, `pnpm check`, `pnpm build` and `pnpm test` are green. No third pass.

### Fixed
| Reviewer | Severity | Where | Finding | Done |
|---|---|---|---|---|
| test | BLOCKER | `playlistScreen.test.tsx` | "asks for none" could not fail | the calls are counted; the plain square of a playlist without a cover has its own test |
| test | WARNING | same | failed covers checked before the failure; no test held the covers back; a happy path walked twice; helpers hid the values checked | tests rewritten |
| UX, architecture | WARNING, INFO | `PlaylistScreen.tsx` | an empty playlist read "all rated" above nothing | an empty screen of ADR 0015, with "New playlist", in three languages |
| UX | WARNING | `es.json` | "valorar", where the app says "puntuar" | "puntuar" |
| architecture | WARNING | `PlaylistScreen.tsx` | "Rate in full screen" of the wireframes, left out and written nowhere | added to the plan of 0057 |
| architecture | WARNING | `tests/e2e/test.ts` | the cover rewrite had no backend request | entry 33 of `backlog/backend-requests.md` |
| architecture | INFO | `usePlaylist.ts` | a cover the API left out was never asked for again | asked again every second, 4 calls at most |
| architecture | INFO | `Cover.tsx` | 4 px corners on the large cover of the desktop, 8 in the design | 8 px from `md` |
| architecture | INFO | `styles.css` | genre names that no gate compares to the API | a test |
| test, second pass | WARNING | tests | score and cover not tied to their track; artists, loading screen, band colour and the end of the retries unchecked | tests added, the band colour in the e2e one |
| test | INFO | tests | the 100 covers of a call, text only, names and comments, covers found by tag | done |
| docs | INFO | `docs/product/`, sidebar | summary behind, old label, an unclear sentence | done |

### Rejected findings
- **UX, INFO: a chevron on "Why these tracks?".** The wireframe draws it without one: a design of the owner's, kept.
- **UX, INFO: a quieter "to rate" pill until 0058.** The wireframe draws it filled, and 0058 makes it a button.
- **Test, INFO (both passes): compute the contrast of each band palette in a unit test.** The UX reviewer computed the
  contrast of the text on the start colour of every band and reported no fault. A calculation kept in the tests would cover
  palettes that have not changed since; not worth its code now.

### For the owner
- No finding asks for a decision. The texts of the empty playlist are new, and his to change.
- The chevron and the pill above are the two choices of design he may want otherwise.

### How to test by hand
`pnpm qa`, then the rows of [the try-it page](../../docs/product/try-it.md) from "Build my profile" to "Open the playlist"
and the three after it, as `ada@example.com` (`fictional-password`). The covers stay plain squares (backend request 33).
The empty playlist and the late cover can't be provoked by hand: their tests cover them. Emails are on
`http://127.0.0.1:8035`, the logs in `pnpm qa:logs`; `pnpm qa:down` at the end.
