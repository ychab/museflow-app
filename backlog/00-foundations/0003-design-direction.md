---
id: "0003"
title: "Design direction: a clickable mockup"
epic: 00-foundations
status: in_progress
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
   Every paid action says so discreetly on its button, with its share of the budget.
10. **The budget's unit:** a percentage first ("62% used, renews on January 1"), then in brackets a very rough
    estimate of what it is worth ("about 4 playlists or 1 profile"). Euros are not hidden on principle (the owner
    likes to be upfront), but LLM prices move too much to show them for now; to revisit later with the data the
    backend already reports.
11. **Theme:** the default follows the phone's setting; a setting in the Account tab forces light or dark. The mockup
    is drawn dark first, where the music's colours are judged; the light theme follows from it, and the owner checks
    on the mockup that a light music app does not surprise too much.

**Next, in a fresh session:** 2 or 3 visual directions (palette, typography, density, the shell on phone and
desktop) as private artifact pages; the owner picks or mixes; then the clickable mockup of the wave 1 journey, with
both rating modes and the phone sacrifices of the heavy screens offered explicitly.
