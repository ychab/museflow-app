---
title: "Product"
---

**Today:** a visitor registers through a link sent by email, logs in, stays logged in on this device, connects Spotify, reads on
Discover how to ask Spotify for the history, imports its file, and logs out from the Account. It then builds the taste profile from that history, and reads it. It then asks for a discovery playlist, and follows its making, then reads its tracks and why they were chosen. Behind the login, four
entries: the Account works, Rate has no content yet. The AI budget is in sight on every
screen with the four entries. The first journey, from Spotify to a first playlist, comes with wave 1. [Try it](try-it.md) on your machine.

- **Spotify comes first:** a logged-in user without it lands on `/connect` from every screen but "Your data", and may
  still log out. `/connect` shows neither the entries nor the budget. The way back from Spotify takes the one-time `code`
  and `state` out of the address at once ([why they are there](../concepts/single-page-app.md#leaving-the-app-and-coming-back)); a refusal or an expired
  agreement says so, with "Try again". A connected user may open `/connect` to connect again.
- **Discover on the first day**: the three steps to the first playlist, the first one marked as next, and at
  `/import/request` how to ask Spotify for the file. The steps stay once the history is imported, the
  profile then marked as next.
- **[The import](import.md)**, at `/import`: the file of the listening history is sent, with its progress. It opens from
  Discover, and from Rate and Profile. Discover follows the import to its end or its failure, and a dot marks its entry
  when it ends while the user is elsewhere.
- **[The profile](profile.md)**, at `/profile/build`: a name, the cost said first, then the build, followed on Discover
  and Profile. A build that stopped says why, and goes on. The Profile entry then opens the portrait of the default
  profile.
- **[The playlist](playlist.md)**, at `/playlists/new`: a wish, a direction and a number of tracks, then the making,
  followed on its screen and on Discover, then its tracks and their reason at `/playlists/:id`.
- **Your data**, at `/privacy`, logged in or not: what is kept, what an AI receives, who can read it, and how to have the
  account deleted ([its rules](your-data.md)). The registration says that an AI will read the history, and leads there.
- **Behind the login**, four entries: Discover, Rate, Profile and Account, in a bar at the bottom on a phone, in a column
  on the left on a wider screen. Rate says what will be there, and what is missing; Profile, where the profile stands.
- **The AI budget**, at `/budget`: the share used of each capped period and when it starts again, in the time zone of the
  device. On the other
  screens, a pill on a phone, or a card in the column on a wider screen, shows the period most used and opens it. An account
  with no cap shows neither.
- **On a wide screen**, the content of a logged-out screen is centred in the height, and the button and its error sit
  right under the fields. On a phone, the button stays at the bottom.
- **The language** follows the browser. A choice made at the registration is kept on the device, and becomes the account's.
- **A session** lasts 30 days from its last use, in every tab of the browser. A logout in one tab logs out the others. A session the API ends says so in every tab, then leads back to the screen.
- **The link of the email** is forgotten when its page is closed or reloaded: open it again from the email.
- **Offline**, a banner at the top says so, and goes when the network is back. A screen not opened yet
  cannot load offline: it says so, and "Try again" opens it once the network is back.
- **A screen that breaks** because of a bug of ours says that it stopped working, with "Try again".
- **An address the app does not know**, mistyped or too old, says that the page does not exist, with a link to the home
  page, or to the login when logged out.
- **A forgotten password** cannot be reset from the app yet: it comes with the account epic.

What is already decided:

- **A fifth entry, Stats,** comes with its screen
  ([ADR 0015](../adr/0015-navigation-and-ux-rules.md)).
- **French, English and Spanish** from the first day ([ADR 0013](../adr/0013-three-languages-from-day-one.md)).
- **The phone first**, then wider screens ([ADR 0002](../adr/0002-web-first-mobile-later-one-repo.md)).
- **Nobody waits in front of a long job:** the app says when it is ready
  ([ADR 0014](../adr/0014-installable-app-and-push.md)).
