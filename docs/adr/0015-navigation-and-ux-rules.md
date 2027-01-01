---
title: "0015. Five entries everywhere, and one way to show each state"
---

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** owner
- **Amended:** 2026-12-27 by the owner (ticket 0024): the URL `/register/sent`, and the text of a button that waits; 2026-12-27 by the owner
  (ticket 0025): where a login leads after a logout; 2026-12-30 by the owner (ticket 0042): an address the app does
  not know; 2027-01-01 by the owner (the scope of wave 1): `/privacy`, `/playlists/new/:jobId`, `/import/request`,
  `/notifications`, the profile the entry opens, the Stats entry that comes with its screen, the place of an error on a wide screen

## Context
The clickable mockup (ticket 0003, https://claude.ai/artifact/S6ND8E2NeXi3DBQQT2WqSU, private) settled the screens of
the first journey. The agents build the others without the owner in the session: they need the map of the screens, and one
rule for each state that comes back on every screen (an error, a running job, nothing to show, an action to confirm).

## Decision

### Navigation
The same five entries in the same order, in a bottom bar on the phone and a left column on the desktop: **Discover,
Rate, Profile, Stats, Account**. No hamburger menu. The phone's bar is full at five: a sixth section moves the account to
the top right. Until its screen exists, the Stats entry does not show: four entries.

```mermaid
flowchart TD
  subgraph out["Logged out"]
    login["/login"] --> register["/register"]
    login --> reset["/password/reset"]
    register --> sent["/register/sent"]
    sent -. email .-> rc["/register/confirm"]
    reset -. email .-> prc["/password/reset/confirm"]
  end
  rc --> connect["/connect (Spotify, forced)"]
  connect -. Spotify .-> cb["/spotify/callback"] --> disc
  login --> disc
  prc --> disc
  subgraph tabs["The five entries"]
    disc["/ (Discover)"]
    rate["/rate"]
    profile["/profile (the default)"]
    stats["/stats"]
    account["/account"]
  end
  disc --> import["/import"]
  disc --> request["/import/request (ask Spotify for the file)"] --> import
  import --> notif["/notifications (the question, once)"]
  disc --> build["/profile/build"]
  disc --> new["/playlists/new"] --> making["/playlists/new/:jobId"] --> pl["/playlists/:id"]
  pl --> rate
  profile --> profiles["/profiles"] --> one["/profiles/:name"]
  profiles --> build
  account --> budget["/budget"]
  account --> import
  account --> privacy["/privacy"]
  register --> privacy
  import --> privacy
```

- The paths are in English, whatever the language of the interface. `/email/confirm` and `/privacy` open logged in
  or not (ADR 0007, ticket 0044).
- Every screen has a URL that survives a reload and a shared link; the sort and the filters of a list are in it too. One
  exception: `/register/sent` opened elsewhere leads to `/register`, as the email address stays out of the URL.
- A logged-out user who opens a screen logs in, then lands on that screen. Except after a logout: until the page is
  reloaded, the next login opens Discover, as the next user of the device may be someone else.
- A screen below an entry has a back link that names where it goes, and keeps its entry selected in the bar.
- The history is imported again from a line of the Account, "My history"; the first time, Discover leads to it.
- The budget is in sight on every logged-in screen and opens `/budget`.

### Actions
- The action that validates a screen is pinned at the bottom on the phone; it never moves from one step to the next.
  On a wide screen, it sits right under the fields, the whole centred in the height; behind the login, in a column beside the menu.
- A button that waits for an answer cannot be pressed again, and says "One moment…" in place of its verb.
- A paid action says "uses your AI budget" on its button, with no figure and no extra confirmation.
- **Budget used up:** the paid buttons stay in sight, disabled, with the reason and the renewal day under them. Rating,
  listening, reading the profile and the stats go on.

### Confirmations
| Action | What happens |
|---|---|
| Can be undone by hand (a rating, a verdict, a setting, a blacklist entry) | done at once, no question |
| Destroys something (a profile, a playlist, tracks, all the ratings of a source) | a confirmation that names the thing, says what is lost, what is kept, and what getting it back costs |
| Deletes the account | the same, plus the current password, which the API requires |

The destructive button is red and carries its verb ("Delete the profile", never "OK"); keeping is always offered
beside it.

### Errors
An error shows **where the user acted**, stays until they act again, and says what happened, then what to do. It is
translated from the API's `code`, never from its English `detail`. No message that vanishes by itself.

| Error | Where |
|---|---|
| A field (`422`) | under the field; what was typed is kept |
| An action refused or failed | a block right above the button, on every width, which stays usable to try again |
| A screen that cannot load | in the place of the content, the navigation still there, with "Try again" |
| Too many attempts (`429`) | the block, with the time to wait |
| Offline | a banner at the top, gone when the network is back |
| Spotify revoked, no active device, no Premium | a block that says the exact gesture: connect again, start a track in Spotify |
| Session ended | the login screen, with one sentence on why, then back to the screen |
| A code the app does not know | "Something went wrong on our side", and "Try again" |
| An address the app does not know | a screen "This page does not exist", with a link to the home page |

### Running jobs
- The user never waits in front of a job: "go on with your day, we will tell you when it is ready".
- A job shows in two places only: the card on Discover, and the screen of what it makes (the profile, the playlist).
- A real bar when the API gives a count, a bar with no end otherwise, the current step in words. Never a time left,
  never a checklist: a playlist may go back a step.
- Its end: a badge on its tab, the card on Discover, the push notification if allowed (ADR 0014).
- A failed job says why in the same place, with "Start again", or the date when it can be (`retry_at`).

### Nothing to show, and loading
- An empty screen says what will be there, what is missing, and offers the one action that brings it.
- An entry is never hidden nor disabled because it is empty.
- While loading, the shape of the content in grey, never a full-screen spinner.

### Reach
Touch targets of 44 px at least, everything usable with a keyboard, a colour never alone to carry a meaning, no movement
under Reduce Motion. A cover is never covered, cropped, blurred nor animated (Spotify's rules, ticket 0003).

## Alternatives
- **Four entries, the stats behind a link in Profile:** hard to find.
- **Four entries, the account at the top right:** too loaded beside the budget.
- **Messages that vanish by themselves (toasts):** missed on a phone, unreadable by many, and gone when the user
  needs them.
- **Undo instead of a confirmation:** pleasant, but the API deletes for good, and a rebuilt profile is paid.

## Consequences
- Each state is one shared component, built with the first screen that needs it; the UX reviewer checks every ticket
  against this page.
- The wireframes of an epic only draw what these rules do not answer.
