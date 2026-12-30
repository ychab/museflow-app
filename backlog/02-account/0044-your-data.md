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
facts come from the backend's `docs/technical/privacy-and-data.md`, being corrected in ychab/museflow#648: read its latest
version first. No API route is needed.

The page is not in the map of ADR 0015. Its address and its links below are a proposal, for the owner to accept with the epic.

## Plan
1. A page `/privacy`, "Your data", readable logged in or not, in the three languages, in plain words and short:
   - what is kept: the email, the listening history (tracks and dates), the ratings, the profiles, the playlists;
   - what is dropped at the import: the IP address, the country, the device;
   - who receives what: OpenRouter, then the provider of the AI model (tracks, dates, ratings, the text typed for a playlist; never
     the name nor the email), Spotify, the hosts of the server and of the files, the email relay, the push service of the browser;
   - what AI providers may keep: they are chosen among those that commit not to store the prompts, but Google may keep one its
     safety filters flag, up to 90 days, never to train;
   - who can read it: the person who runs the server can technically read everything but the password;
   - how long: until the account is deleted, then 3 days at most in the backups;
   - what a deletion leaves: the playlists on Spotify, and the access given to the app, both removed from the Spotify account; the
     tracks in the shared catalogue, tied to nobody;
   - whom to ask for a copy of one's data, or anything else: the person who gave the access. There is no export button, on purpose.
2. A link to it from the registration and from the Account; from the import once that screen exists, next to its button.
3. The deletion screen, when this epic builds it, links to the page, repeats what stays on Spotify, and clears the browser's storage.
4. The page in the map of ADR 0015, in `docs/product/` and in `docs/product/try-it.md`.

Never the word "compliant", nor a legal text: it informs relatives.

## Done when
- A logged-out user reaches the page from the registration, and learns there that their history goes to an AI model, before they give
  anything.
- The page reads in the three languages, and says how to delete the account and what stays after it.
- No sentence of the page contradicts the backend's privacy page.
