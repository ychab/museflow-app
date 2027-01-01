---
id: "0044"
title: "Your data"
epic: 02-account
status: todo
owner_only: false
depends_on: []
decisions: []
---

## Context
Nothing in the app tells a user that their listening history goes to an AI model, and they cannot guess it. A privacy audit of the
three repositories (2026-12-30) found this the main gap: it must be closed before the family gets in (ychab/museflow-infra#7). The
facts come from the backend's
[privacy page](https://github.com/ychab/museflow/blob/main/docs/technical/privacy-and-data.md), on `main`: read its latest version
first, it wins over this ticket. No API route is needed.

**Mockup** (2026-12-31): page "0044 : Vos données" of the [canvas](https://claude.ai/artifact/S6ND8E2NeXi3DBQQT2WqSU), with the French
text. The owner accepted (2027-01-01) the address `/privacy`, layout A (the four essentials, then the details to unfold) and the line in
the Account. Layout B is dropped. The text is to be written again with his remarks, and shown to him: no code before.

**His remarks on the text:**
- **It must age well:** a context rather than names that may change, even if less precise. "The host" and not Cloudflare nor Hetzner;
  "your music provider" rather than Spotify where the sentence allows it, as the app may support others. The same goes for the
  companies behind the AI. Less precise, never false: the facts below stay the reference.
- **A touch of humour,** first on "One person can read them": "Mais ne vous inquiétez pas, l'équipe d'administration a mieux à faire que
  d'espionner votre dernière écoute !" Humour never replaces the fact it follows.
- The same two rules are for the texts of the whole app, in a later pass.

## Plan
1. A page `/privacy`, "Your data", readable logged in or not, in the three languages, in plain words and short. The essentials show
   without scrolling: an AI reads the history, what is kept, who can read it, how to leave. Then the details:
   - **what is kept:** the email, the language, the settings, a password nobody can read back; every play and every skip, with its
     date and time; the ratings, the excluded artists and tracks, the profiles; the playlists, the text typed for them, and the
     verdict on each, which outlives its playlist; the Spotify access, the sessions, the AI budget, the jobs, and the address of a
     notified device;
   - **the Spotify file:** it also holds the IP address, the country and the devices. None of it enters the database, but the whole
     file is stored at Cloudflare during the import: minutes in general, 3 days at most;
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
2. A link to it from the registration, under a sentence that says an AI will read the history, and from the Account; from the import
   once that screen exists, next to its button. The page's back link leads to the registration logged out, to the Account logged in.
3. The page says "Account, Delete my account" only once that screen exists; until then, it says to ask the person who gave the access.
4. The page in the map of ADR 0015, in `docs/product/` and in `docs/product/try-it.md`.

Never the word "compliant", nor a legal text: it informs relatives.

## Done when
- The owner accepted the text.
- A logged-out user reaches the page from the registration, and learns there that their history goes to an AI model, before they give
  anything.
- The page reads in the three languages, and says how to have the account deleted and what stays after it.
- No sentence of the page contradicts the backend's privacy page.
