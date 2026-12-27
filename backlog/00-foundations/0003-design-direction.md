---
id: "0003"
title: "Design direction: a clickable mockup"
epic: 00-foundations
status: done
owner_only: true
depends_on: []
decisions: []
---

## Context
ADR 0011: before the first autonomous wave, the owner accepts the visual identity and the main journeys from a
clickable mockup. MuseFlow's tone: a listener's tool, music first, honest about costs (every paid action shows what
it cost), few and confident suggestions.

## Plan
1. Draw the direction: palette, typography, density, light and dark themes, the app shell on phone and desktop.
2. A clickable mockup of the wave 1 journey: login, connect Spotify, import, profile build in progress, a discovery
   playlist, rating a track.
3. The owner reviews; iterate until accepted. Then write the navigation map and the UX rules he settles (errors, jobs
   in progress, empty states, confirmations) as an ADR.

## Done when
- The owner accepted the mockup; its link and the navigation and UX rules ADR are in the docs.

## The owner's taste (grill of 2026-12-14)
1. **References:** Spotify is too busy, things are hard to find; Last.fm looks ten years old. Wanted: simple, clean,
   modern, an interface that breathes, even as features pile up.
2. **Mobile first** (about 80% of the use, maybe all of it): design the phone screen, then add to it for the desktop.
   Both can do everything. Rating tracks: 95% phone. History import: often on the phone too (family members). Stats:
   far easier on a large screen, to cut down hard on the phone. Taste profile: read mostly on the phone, so the
   densest screen to fit: sacrifices to choose. The heavy screens to lighten on the phone: history import, stats,
   taste profile.
3. **Mood:** calm and minimal (a neutral base, one accent colour, room to breathe, the covers bring the colour), with
   colour drawn from the music on the music screens (playlists, taste profile: the cover or the dominant genre).
   Administrative screens (email, language, password) stay neutral. The owner chooses every sacrifice on the phone;
   the agent proposes them explicitly.
4. **Navigation:** a bottom tab bar on the phone (4 entries, always visible, the mobile standard), a left column on the
   desktop. A hamburger menu is ruled out (tiring in use); a hub home screen was tempting for its simplicity but not
   chosen. The tabs themselves are settled on the mockup (proposal: Discover, Rate, Profile, Account).
5. **Onboarding:** the tabs from the start, with a "next step" card on Discover (the home), which also guides a user
   with no history or no taste profile; the other tabs show an empty state that says what is missing. Connecting
   Spotify is forced right after the registration: nothing works without it. The long jobs (history import, taste
   profile build: Celery tasks that can drag) are not filled with distractions: the app says "go on with your day,
   we will tell you when it is ready". Presenting the features while waiting is possible but will not fill minutes.
6. **Telling the user a job is over:** an in-app badge and home card, plus a Web Push notification (ADR 0014); the
   app is installable, and the onboarding shows iPhone users how to add it to the home screen. No email. The mockup
   draws the permission prompt at the start of a long job, and the home screen step.
7. **Rating, two modes, both keeping the API's full 0–10 scale:**
   - **Precise** (the desktop's default): the eleven scores shown at once, one tap rates and moves to the next track;
     a swipe left or right (arrow keys on the desktop) goes back to correct.
   - **Swipe** (the phone's default, the fun one): up skips; left means "not for me", then one tap among 0–3; a tap in
     the middle, then 4–6; right means "I like it", then 7–10. Two gestures, no precision lost; whether it tires in
     use is judged on the mockup.
   The mode is a user setting. Stars and three coarse buttons are turned down: the precision is the point of the tool.
   The weight of a rating in the taste profile is not settled on the backend yet (the history weighs most; strong and
   weak signals are sent) and may move once the app is used.
8. **Wave 1 builds the Precise mode only**; the Swipe mode gets a wave of its own (gestures, animation, keyboard and
   screen reader equivalents). The mockup shows both. The journey first, the details after.
9. **The LLM budget is always in sight:** discovering music is the app's purpose, and it runs on a paid LLM, so the
   budget is not hidden. On every screen, a single dot green / yellow / orange / red; its detail in the Account tab.
   With the budget used up, the app stays useful (rating, listening to the tracks liked), and says when it renews.
   Every paid action says so discreetly on its button, ~~with its share of the budget~~ (dropped on 2026-12-25, below).
10. **The budget's unit:** a percentage first ("62% used, renews on January 1"), then in brackets a very rough
    estimate of what it is worth ("about 4 playlists or 1 profile"; dropped on 2026-12-25, below).
    Euros are not hidden on principle (the owner likes to be upfront), but LLM prices move too much to show
    them for now; to revisit later with the data the backend already reports.
11. **Theme:** the default follows the phone's setting; a setting in the Account tab forces light or dark. The mockup
    is drawn dark first, where the music's colours are judged; the light theme follows from it, and the owner checks
    on the mockup that a light music app does not surprise too much.

## The owner's answers on the directions (2026-12-17)
Canvas (private): https://claude.ai/artifact/S6ND8E2NeXi3DBQQT2WqSU, page "B, deuxième passe" for the second pass.
1. **Direction B, "Pochette", is chosen:** the music colours the screen, round shapes, large covers. A and C are out.
2. **Budget:** the dot and its share everywhere, ~~the approximate cost on every paid button~~ (dropped on 2026-12-25,
   below), plus a progress bar.
   The backend counts it per day or per week ($2 a week by default), never per month: "renews on Monday", not
   "on January 1" (corrects answer 10 above).
3. **Playing a track from the app** is wanted on the playlist screen: a tap on a track plays it through Spotify in the
   background, the app keeps the focus, and the scores unfold under the track.
4. **Covers are still images:** the owner prefers them to looping animations, which distract from the music.
5. **The "next step" card** with the running job is accepted as drawn.

6. **Precise rating on the phone: the fan**, the scores in two arcs under the large cover. The dial is out.
7. **Dark or light ground:** it follows the phone's setting, on the playlist as everywhere (answer 11 above).
8. **Colour when nothing plays** (home, header of a playlist): from the dominant genre, with the app's own palette;
   the cover's own colour is kept for the playing views.
9. **Link to the provider:** a text link ("Open in Spotify") on every playlist and track, even with playback in the app.
   A logo in its place is for later.
10. **The verdict** as drawn: two thumbs, the reasons unfold under the thumb down. The left column of the desktop too.
11. **Playing needs Spotify Premium and an active device:** accepted, it is a condition to use the app.

**Constraints found on the way:**
- Spotify's design rules: the cover uncropped (so never round), corners of 4 px on small and medium devices and 8 px
  on large ones, nothing on top of it (no play button), no animation nor blur; Spotify's logo and a link back.
  Extracting the cover's colours is only described for playing views.
- These rules are Spotify's: each provider has its own (Deezer requires its logo; Apple ties the covers to playback or
  playlists). The app keeps them in one place per provider, never spread over the screens.
- The verdict on a playlist (`PUT /playlists/{id}/verdict`) is `up` or `down`, with an optional reason when down
  (`already_known`, `off_topic`, `too_repetitive`, `not_my_taste`); not on a history playlist.

## Handover (2026-12-17): what is left
The direction is accepted; the mockup of the journey is not started. On the canvas, page "B, deuxième passe" holds the
reference screens: home, rating (fan), playlist in dark and light, home on the desktop. The dial and the page "Trois
directions" are kept for the record only. The canvas is the only copy of the sources (`project/*.dc.html`): read them
back from it before any change, the owner may have edited them.

**The style, from those screens:** Figtree (800 for titles); grounds `#141210` dark and `#f7f4ef` light; pill buttons,
44 px targets at least; covers square, 4 px corners (8 px on the desktop); a coloured band at the top of the music
screens; the budget pill with its bar at the top right, in the left column on the desktop; "New playlist" pinned above
the tab bar, the list scrolling under it. The UI text of the mockup is in French, its tracks are fictional.

**To do, in order:**
1. The clickable mockup of the wave 1 journey: login, connect Spotify (forced after the registration), history import,
   profile build with the push permission and the iPhone home screen step, first discovery playlist, rating in both
   modes (Precise as accepted, Swipe as in answer 7 of the grill). Empty states of the other tabs included.
2. The phone sacrifices of the heavy screens (import, stats, taste profile), offered explicitly: the owner chooses.
3. Once accepted: the ADR of the navigation map and the UX rules (errors, running jobs, empty states, confirmations),
   with the mockup's link in the docs. That closes this ticket.

**Progress (2026-12-17):** step 1 is drawn, on the canvas page "Parcours vague 1" (29 phone screens, `V1-*.dc.html`),
and waits for the owner's review; step 2 only starts after it. Found against the API while drawing:
- The Rate tab reads `/tracks/unrated?source=discovery`, which mixes the playlists and names none: its title is "Your
  discoveries", not a playlist's name.
- A job has no progress figure: a running job is drawn without a percentage. Only the upload has one.
- A skipped discovery track comes back later: `PUT /tracks/{id}/rating/skip` is for good, and only hides history tracks.
- The default playlist name is technical (`backlog/backend-requests.md`, entry 24).
- Swiping moves the cover under the finger, with no tilt and nothing over it: to check against Spotify's "no animation".

**The owner's review of step 1 (2026-12-18):** delighted overall; polish all of this, show a new render, and only then
move to step 2. The generator of the screens was removed by ticket 0030: the canvas holds the mockups, and Git the tool's history.
1. **Titles centred** on the whole journey: the screen title and its line of text (login first), the round icons of the
   empty states and of the "done" states too, with more room between the icon and the title.
2. **Email sent:** remove the envelope icon, it breaks the layout.
3. **Spotify refused:** the error box moves for a few seconds when it appears (none under Reduce Motion), has more room
   around it, and try a translucent orange ground, checking the text contrast.
4. **Budget:** an explanation is missing: the budget is weekly, what it allows, how it renews. Place it where the user
   meets it (the pill, the profile build, the Account tab).
5. **Profile name:** prefilled for the uninspired (it already is, "Mon profil"; the owner suggested "default").
6. **Profile ready:** keep the home with the steps, add a link to the profile's detail ("Lire mon profil"), whose screen
   comes with step 2.
7. **Tabs that lead nowhere in the mockup** (Profile when ready): in the app every tab works (an empty state at worst);
   wherever one is inactive, say it visually and to a screen reader.
8. **Playlist being made:** when ready, a green check (the budget's green) centred under the title; while waiting, a
   bar, indeterminate since the job gives no progress.
9. **Swipe:** the hint lacks "up: skip"; the three directions and the tap must all be told.
10. **"All rated":** the check in the budget's green, centred, placed higher or lower.
11. **The fan** stays (flat, one tap), though the owner is not fully convinced; Precise and Swipe are two different
    modes, not complementary ones: kept as drawn. "It looks very Spotify": accepted, music apps all look alike.
- Ideas for later, written in `backlog/backend-requests.md`: client settings kept on the server (entry 25), a playlist's
  score as the mean of its ratings (entry 26), the copy of the playlist at Spotify made optional once playback works
  (entry 27).

**Polish done (2026-12-18)**, on the canvas (`V1-*`, version 1797577903-b0ed), rendered with the interactive states:
- Titles and their text centred on every content screen and empty or done state; the round icons centred, with more
  room under them. The tab headers ("Découvrir" beside the budget pill) stay left: centred, the title runs into the pill.
- Email sent without the envelope. Spotify refused: the box shakes three times as it appears (none under Reduce Motion),
  more room, a translucent orange ground (contrast 13:1 for the title, 11.5:1 for the text).
- The budget explained on a screen of its own (`V1-Budget`), reached from the pill on every screen, the profile build
  and the Account tab. Checked against the backend: ISO week from Monday 00:00 UTC ($2 by default, a daily cap possible
  per user); paid: taste build, discovery and exploration playlists; free: import, rating, listening, history playlists;
  used up: a playlist already queued runs to its end, a build pauses and resumes when queued again.
- "Lire mon profil" on the ready home, and the Profile tab, drawn inactive ("étape 2", `aria-disabled`, "bientôt" to a
  screen reader) until step 2 draws the screen.
- Playlist being made: the title, then an indeterminate bar, then the green check in its place. The profile build uses
  the same bar. The owner's remark "the app cannot follow a playlist" is half true: polling gives the status, not the
  step; the step is asked in ychab/museflow#560 (`backlog/backend-requests.md`, entry 28).
- Swipe: "↑ Vers le haut pour passer", the arrows on the side choices, "touchez" on the middle one.
- "All rated" and the end of a rating session: the check in the budget's green, centred, higher on the screen.
- Profile name: the hint "Gardez-le, ou donnez-lui un nom à vous." under the prefilled "Mon profil".

**The owner's answers to the four open questions (2026-12-18):**
1. **Tabs:** Discover, Rate, Profile, Account (Découvrir, Noter, Profil, Compte), as drawn.
2. **Budget colours:** green under 40%, yellow 40–60%, orange 60–80%, red from 80% to 100%, so that red is seen coming
   and not only once the budget is spent.
3. **No active Spotify device:** the banner in place, as `V1-SansAppareil`; rating stays possible without listening
   (a track known by heart).
4. **Swipe:** the cover stays still. The gesture covers the whole screen but the tab bar, not the cover alone, or
   nobody would understand it; the rating panel under the cover follows the finger sideways (not up: nothing may cover
   the cover), and "up: skip" is told by the hint. Drawn so on the canvas (version 1797578748-9c3d).

**The owner's second review (2026-12-18), applied (canvas version 1797579868-1eac):**
- Centred text under a title reads oddly once it is long: kept for now, to look at again.
- **Layout rule:** the content breathes and is centred in the room the screen leaves, with more space between the
  text and what follows; it scrolls when longer. The validating actions (go on, confirm, cancel) are always pinned at
  the bottom, above the tab bar when there is one, so that they do not jump from one screen to the next. Other
  interactions (the archive to choose) stay in the content, centred. Applied to the step screens and the homes; the
  empty states of the tabs and "all rated", which the owner liked as they are, keep their action in the centred block.
- **Swipe:** the tap in the middle had stopped working (the gesture captured the pointer at once): fixed, the pointer is
  captured only once it drags. Once a side is chosen, the scores open on a focused layer over the screen (an opaque
  ground, no blur: Spotify forbids blurring a cover), stacked from top to bottom, 72 px high, with "Annuler".

**No estimated cost on the paid buttons (owner, 2026-12-25):** a "~3%" would hardly change what the user decides, and a
wrong one would cost the gauge its trust. `backlog/backend-requests.md` entry 21 is declined. Instead:
- A paid button says in fixed text that it uses the budget; the profile build says that it uses more of it.
- The budget screen compares once, in fixed text: a profile costs about as much as 4 playlists ($0.22 and $0.06 in the
  backend's `docs/product/business-model.md`). It never says how many are left.
- The gauge is read again when a job ends. Its rise is never shown as the cost of the job: the enrichment of the tracks,
  in the background, spends from the same budget.

**The mockup updated with what the backend shipped (2026-12-26, canvas version 1798278549-f148):**
- **Budget:** the paid buttons say "uses your AI budget" on a second line, the figures are gone.
- **Correction, importing is not free:** the worker tags the genre and mood of the tracks right after an import, on the
  user's budget (ychab/museflow#570 and #571): up to about $1 for 10,000 tracks, half of the default week. The import
  screen and the budget screen say so, and the gauges drawn after the import count it.
- **Running jobs:** a real bar with its count for the import ("1 240 titres sur 3 214") and the profile ("Époque 3 sur
  8"); the current step in words for a playlist (ychab/museflow#560).
- **Playback:** a bar with the position in the track on the rating screens, which moves in the track too; no active
  device: "start any track there, then come back", as opening Spotify is not enough (ychab/museflow#343).
- **Account:** the rating mode and the theme follow the user on every device; the notifications belong to the phone.

**The owner's review (2026-12-26): step 1 is accepted overall**, on the canvas version above. With it:
- **MuseFlow recommends, it is not a player:** the copy of the playlist in Spotify stays (entry 27 of the requests is
  dropped). Playback in the app only serves the rating.
- **The cost of the import:** no need to be precise, above all the first time; the line on it could almost go ("to be
  seen"). Proposed: take it off the import screen, keep one sentence on the budget screen, as the gauge does rise.
- **Rating from the playlist itself:** asked by the owner (a tap on "à noter" plays the track, with a bar to move in it,
  and gives the scores). Already drawn on `V1-PremierePlaylist`: the tap plays and unfolds the scores 0 to 10 under
  the track; only the position bar is missing. Proposed: add the bar, keep the buttons rather than a drop-down list (one
  tap, not two), and keep the full screen for rating in a row, where the Precise / Swipe setting applies. To confirm.

**The owner's answers (2026-12-26):**
- **Rating from the playlist:** yes. The position bar is not a line of its own: it lies behind the title and the artist of
  the playing track, between the cover and the button on the right, and a tap on it moves in the track.
- **The cost of the import:** the line leaves the import screen; the budget screen already says it.
- **The phone sacrifices:** the table below, as completed against the backend's `openapi.json`.
- **Statistics:** no tab of its own on the phone, a link in Profile; on the desktop, where there is room, an entry of the
  left column.
- **A list of the profiles** was missing: the API holds several per user.

| Screen | On the phone | Desktop only |
|---|---|---|
| Import | all of it, as drawn | nothing |
| Profile | the archetype, the summary, the discovery style, the main genres (always / now), the eras folded with their moods | the weights of the genres and moods, the behavioural traits, the technical fingerprint, the life phases |
| Stats | top 10 artists, tracks and genres, one sort | the filters, the other sorts, the long lists, the artist candidates, the tops by mood and by language |

**Step 2 drawn (canvas version 1798281666-2839, page "Étape 2 : Profil et statistiques"), waiting for the owner's
review.** Phone: `V1-Profil`, `V1-Profils`, `V1-Stats`. Desktop: `V1-ProfilBureau`, `V1-StatsBureau`. Choices to review:
- On the playing row, "pause" takes the place of "à noter", as the scores are already unfolded under it.
- The Profile tab opens the latest profile, not the list, which would be one more tap for a user with a single profile.
- The overall score of the stats has no readable unit: it gives the rank, its figure is not shown.
- The top tracks are the rated tracks only, all the API ranks; the screen says so.

**The owner's review of step 2 (2026-12-26):** the desktop screens and the phone statistics are accepted as drawn; the
desktop keeps its Statistics entry in the left column. Applied on the canvas:
- **Profile on the phone:** "Ce que racontent vos écoutes" (`life_phase_insights`) comes back, right above "En ce moment".
  It is another field than the text under the title (`musical_identity_summary`): neither is shortened. The life phases
  therefore leave the "Desktop only" column of the table above.
- **Several profiles:** the new playlist asks which one to start from (`V1-NouvellePlaylistProfils`); with a single profile
  the line is absent and the default applies.
- **Deleting a profile:** a link at the bottom of the profile, then a confirmation (`V1-ProfilSupprimer`) that says what is
  kept (playlists, ratings, history) and what rebuilding costs.
- **A profile from the rated tracks only:** not now, it takes many ratings first. The example in "Mes profils" that looked
  like a bonus link is now a plain second profile.

- **Statistics on the phone: a fifth tab** (Découvrir, Noter, Profil, Stats, Compte), which replaces the link in Profile and
  the four tabs of the earlier answers. The phone and the desktop now have the same entries in the same order. Turned
  down: the account at the top right beside the budget, too loaded. The bar is full at five: a sixth section would move the
  account to the top right. Drawn on every screen, with the empty state `V1-StatsVide`.

**Closed (2026-12-26):** the owner accepted [ADR 0015](../../docs/adr/0015-navigation-and-ux-rules.md), the map of the
screens and the UX rules, which links the mockup. With it, a line "Mon historique" in the Account, to import again later.
