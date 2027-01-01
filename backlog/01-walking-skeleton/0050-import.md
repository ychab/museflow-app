---
id: "0050"
title: "Import the listening history"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0044", "0049"]
decisions: []
---

## Context
The first hard pattern of the wave: a file of up to 100 MB, sent from a phone. `POST /tracks/streaming-history` takes the ZIP as
Spotify delivers it and answers with a job.

Wireframes: [`D-Importer`](wireframes/D-Importer.dc.html), whose text wins over `V1-Importer`, and
[`V1-ImporterBureau`](wireframes/V1-ImporterBureau.dc.html) on the desktop, with its error.

The text under the file, accepted on 2027-01-01: "Vos titres, écoutés ou passés, et leurs dates. Le reste, comme votre adresse IP ou
vos appareils, n'est pas retenu, et le fichier est effacé une fois l'import fini." Below it, the link to `/privacy`.

## Plan
1. `/import`: choose the file; refuse at once what is not a ZIP or is over 100 MB, without sending it.
2. The sending with its real progress. The browser's `fetch` does not give it: the exception lives in `src/api/`, the only layer
   that may use the network (ADR 0017), and keeps the renewal of the token.
3. While it is sent, "keep the app open"; leaving the page asks first. Once sent, "you can close the app", then Discover.
4. The errors: not the right file, too large, an import already running, the storage out of reach, the network cut. The user can
   choose another file.
5. The empty screens of Rate and Profile now lead here. So do two buttons that 0049 left out, as the screen did not exist:
   "I have my Spotify file" on Discover (the main one, "How do I get it?" becomes the second) and "I got the file" on
   `/import/request`. Once the file is sent, the `["history"]` query is read again.

## Done when
- An e2e test imports the backend's fictional history and lands on Discover.
- Unit tests: each error of step 4, and the progress said to a screen reader without a flood of messages.
- The name of the file never leaves the screen: not logged, not in the address.
