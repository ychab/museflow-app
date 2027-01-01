---
id: "0044"
title: "Your data"
epic: 01-walking-skeleton
status: in_progress
owner_only: false
depends_on: ["0046"]
decisions: []
---

## Context
Nothing in the app tells a user that their listening history goes to an AI model, and they cannot guess it. A privacy audit of the
three repositories (2026-12-30) found this the main gap: it must be closed before the family gets in (ychab/museflow-infra#7). The
facts come from the backend's
[privacy page](https://github.com/ychab/museflow/blob/main/docs/technical/privacy-and-data.md), on `main`: read its latest version
first, it wins over this ticket. No API route is needed.

**Accepted by the owner (2027-01-01):** the address `/privacy`, the layout (the four essentials, then the details to unfold), the
line in the Account, and the French text as drawn on [`D-A-TexteEntier`](wireframes/D-A-TexteEntier.dc.html). Take it word for word;
the English and the Spanish say the same, humour included. Screens: [`D-A-Telephone`](wireframes/D-A-Telephone.dc.html),
[`D-A-TelephoneConnecte`](wireframes/D-A-TelephoneConnecte.dc.html), [`D-A-Bureau`](wireframes/D-A-Bureau.dc.html),
[`D-Inscription`](wireframes/D-Inscription.dc.html).

**The rules of that text**, for any later change:
- **It ages well:** "your music provider", "a host", "an intermediary", rather than names that may change. Less precise, never
  false: the backend's page stays the reference.
- **A touch of humour**, which never replaces the fact it follows.
- The same two rules are for the texts of the whole app, in a later pass.

**In this wave** (the owner, 2027-01-01), before the import: it is the first time the app sends a history to an AI.

## Plan
1. A page `/privacy`, "Your data", readable logged in or not, connected to Spotify or not, in the three languages, in
   plain words and short. The essentials show without scrolling: an AI reads the history, what is kept, who can read it, how to
   leave. Then the details, here with the names the page does not give:
   - **what is kept:** the email, the language, the settings, a password nobody can read back; every play and every skip, with its
     date and time; the ratings, the excluded artists and tracks, the profiles; the playlists, the text typed for them, and the
     verdict on each, which outlives its playlist; the Spotify access, the sessions, the AI budget, the jobs, and the address of a
     notified device;
   - **the Spotify file:** it also holds the IP address, the country and the devices. None of it enters the database, but the whole
     file is stored at a host during the import: minutes in general, 3 days at most;
   - **who receives what:** OpenRouter, then the provider of the AI model (tracks, when they were played, ratings, exclusions, the
     profile, the text typed for a playlist; the app adds neither the name nor the email); Spotify, which also sees the IP address
     of a device that shows covers; the hosts, Hetzner and Cloudflare; the email relay; the push service of the browser;
   - **what AI providers may keep:** those chosen commit not to train on the data. Some may keep any prompt for a time to detect
     abuse; Google says only a flagged one, up to 90 days. MuseFlow cannot verify it;
   - **who can read it:** the person who runs the server can technically read everything but the password;
   - **how long:** until the account is deleted, then about 3 days in the backups, longer if the daily backup fails;
   - **what a deletion leaves:** the names of the tracks in the shared catalogue, with no link to the account; traces in the logs of
     the server, with no fixed end (at times a playlist or an artist, very rarely an email); the emails received; what an AI provider
     kept; the playlists on Spotify and the access given to the app, both removed from the Spotify account;
   - **whom to ask** for a copy of one's data, or anything else: the person who gave the access. There is no export button, on
     purpose.
2. A link to it from the registration, under the sentence that says an AI will read the history, as drawn. The links from the import
   (0050) and from the Account (0060) come with their screens. The page's back link leads to the registration logged out, to the
   Account logged in.
3. The page says to ask the person who gave the access to delete an account. Naming the button of the Account comes with that button
   (epic 02).
4. The page in `docs/product/` and in `docs/product/try-it.md`.

Never the word "compliant", nor a legal text: it informs relatives.

## Done when
- The French page is the accepted text, word for word.
- A logged-out user reaches the page from the registration, and learns there that their history goes to an AI model, before they give
  anything.
- The page reads in the three languages, and says how to have the account deleted and what stays after it.
- No sentence of the page contradicts the backend's privacy page.
