---
id: "0044"
title: "Your data"
epic: 01-walking-skeleton
status: review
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

## Review
Five reviewers against `origin/wave/1`, one pass. None ran again: the fixes are small and reshape nothing. `pnpm check`,
`pnpm build` and `pnpm test` are green after them.

| Reviewer | Verdict | Findings | Fixed |
|---|---|---|---|
| architecture | pass | 2 info | 2 |
| security | pass | 1 info | 1, by a check |
| test | changes needed | 1 blocker, 1 warning, 5 info | 4, 3 rejected |
| ux | changes needed | 1 blocker, 1 warning, 2 info | 4 |
| docs | pass | 4 info | 4 |

What was fixed (a finding made by two reviewers counts for each):
- **Blocker:** an email typed at the registration was lost by following the new link. It is now kept for the tab as it is
  typed, apart from the address already sent, and forgotten when a session opens or ends.
- **Blocker:** no test held the French page to the accepted text. One now compares the whole screen with the text of the
  wireframe.
- **Warnings:** a test found the back link by its CSS class; in Spanish, "alojamiento" read as lodgings.
- **Info:** "Pero tranquilo" addressed a man; the titles of the details are now headings; the walk-through names the screens
  open logged in or not; a test name, `tests/AGENTS.md` and `try-it.md` are clearer.

**Checked by hand, once:**
- The backend's privacy page, on its `main`, against the three languages: no sentence contradicts it. The reviewers could
  only check against the ticket or the pinned commit.
- "Without scrolling" at 390 x 844, in the three languages: the last essential ends at 660 px at most, the bar of a logged-in
  user starts at 779 px. The test checks English, logged out.

**Choices of the owner:** none of the findings needs a decision.

### Rejected findings
- **The 412 x 915 phone of the logged-in test hides a refusal of the accessibility check** (test, info): what is refused is
  a folded title half under the bar at the top of the scroll, which one scroll frees. The test and `tests/AGENTS.md` say why.
- **The English unit test repeats the visitor's journey** (test, info): it is one row of a table that reads the same facts in
  the three languages; without it the table would skip one.
- **No test of `/privacy` failing to load with the menu kept** (test, info): no link in the app leads to the page once logged
  in, so the journey that would fail cannot be walked. It can be with the line of the Account (0060).

## How to test by hand
`pnpm qa`, then http://127.0.0.1:3000. The account is `ada@example.com` / `fictional-password`. Emails:
http://127.0.0.1:8035 (none needed here). Logs: `pnpm qa:logs`.

1. Logged out, open "Create an account". Under the fields, you read that an AI will read what you listen to.
2. Type any email, then follow "What happens to your data". "Your data" opens; in a phone window (390 x 844), its four
   essentials show without scrolling.
3. Unfold each detail: its text shows.
4. Follow "Create an account" at the top: the email you typed is still there.
5. Change the language to French, open the page again: it reads as the text you accepted.
6. Log in, then open http://127.0.0.1:3000/privacy: the same page, the four entries with Account marked, and a link back
   to the Account.

`pnpm qa:down` when you are done.
