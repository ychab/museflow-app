---
id: "0050"
title: "Import the listening history"
epic: 01-walking-skeleton
status: review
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
   `/import/request`.

## Done when
- An e2e test imports the backend's fictional history and lands on Discover.
- Unit tests: each error of step 4, and the progress said to a screen reader without a flood of messages.
- The name of the file never leaves the screen: not logged, not in the address.

## Choices made
- **"Try again"** sends the same file again when the file is not at fault (network, storage, an import already running):
  ADR 0015 wants the action to stay usable. A wrong file only offers "Choose another file".
- **Leaving** asks in a `<dialog>` of the app (`ui/ConfirmDialog.tsx`), as ADR 0015 draws a confirmation; a reload or a closed
  tab gets the browser's own question.
- **"Continue"** leads to Discover. The question about notifications of the wireframe comes with 0018.
- **A gap:** the back link of "Your data" leads to the Account even from here: ticket 0067.
- **The API** refuses an upload longer than the token lasts, 15 minutes: backend request 31.

## How to test by hand
`pnpm qa` (the data is thrown away; logs: `pnpm qa:logs`). Account: `ada@example.com`, with the password `pnpm qa` gives.

1. Log in, press "I have my Spotify file". "Import your history", with what MuseFlow keeps of the file.
2. Choose a photo. "This file does not hold your listening", with "Choose another file".
3. Make a file to watch a long sending: `head -c 50M /dev/urandom > /tmp/big.zip`. Slow the upload down (F12, Network,
   throttling, a custom profile with an upload of 8000 kbit/s), then choose it. The bar moves with its percentage, and "Keep the app open".
4. While it is sent, press "Rate": "Stop sending the file?". "Keep sending" stays. Reload: the browser asks too; stay.
5. At the end it is refused as not a readable ZIP. Remove the throttling.
6. Choose `.e2e/museflow/e2e/assets/streaming-history.zip`: "you can close the app". "Continue" leads to Discover; reload a
   few seconds later, the first steps are gone.

## Review
Base `origin/wave/1`. No blocker, no blocking decision.

| Reviewer | Verdict | Findings | Fixed |
|----------|---------|----------|-------|
| architecture | changes needed | 1 warning, 4 info | the warning, 2 info |
| security | pass | 3 info | 3 |
| test | changes needed | 6 warnings, 3 info | all |
| UX | changes needed | 3 warnings, 3 info | the warnings, 1 info |
| docs | changes needed | 2 warnings, 5 info | the warnings, 3 info, 1 in part |
| security, on the fixes | pass | none | |
| architecture, on the fixes | changes needed | 1 warning, 3 info | the warning |

What the fixes changed that the user can see: another account logged in from another tab no longer finds the file chosen
before; the focus stays on the file after "Try again" and goes back where it was after "Keep sending".

### Rejected or left, and why
- **Issue of backend request 31 not opened** (architecture twice, docs): the loop cannot open issues, and the entry in
  `backlog/backend-requests.md` is enough there.
- **Leaving at 100% says "the file is not sent"** (architecture), while the API has not answered yet: "left" is not
  "accepted", and whether the import is queued after a cut there was not checked. The question stays the cautious one.
  Its wording is the owner's to change.
- **The dashed card looks like a drop zone** (UX): a suggestion, no rule; dropping a file is not in the ticket nor the
  wireframes. The owner's call.
- **The error may be below the fold at 320 x 568** (UX): not checked in a browser. The order is the wireframe's.
- **No diagram on the concept page** (docs): the words it named are now explained; three short sections of one request did
  not call for one.
- **Two renewals of the token in a row** when it had expired before an upload (architecture, on the fixes): safe, under the
  lock, and not worth a second path.
- **The screen sorts the API's codes into a wrong file or a new try** (architecture, on the fixes): it chooses a title and a
  button, which is display.
- **No test of an upload refused as expired then sent again** (test): the retry is the one of every call, tested there, and
  it did not change.
