---
title: "A single-page app"
---

**In one sentence:** the server gives the same nearly empty page whatever the address, and a program inside the browser draws
every screen.

## The world you know, and this one

| | Django, or FastAPI with Jinja | This app |
|---|---|---|
| Who writes the HTML | the server, at each request | JavaScript, in the browser |
| What a click on a link does | a new request, a new page | swaps a part of the page, with no request for a page |
| What travels after the first load | HTML | JSON, and the code of a screen the first time it opens |
| Where the state lives | the session, the database | the browser's memory, the URL, the API |
| What is deployed | a running process | a folder of files |

Think of a desktop program that installs itself each time you open the page, then talks to an API. The browser is the
operating system, and the app is one long-running process per tab.

## What happens, step by step

```mermaid
sequenceDiagram
  actor U as User
  participant B as Browser
  participant H as Static host
  participant A as MuseFlow API

  rect rgba(128, 128, 128, 0.1)
    Note over U,A: 1. The first load
    U-->>B: opens /rate
    B->>H: GET /rate
    H->>B: index.html, always the same one
    B->>H: GET the JavaScript and the CSS it names
    H->>B: the files
    B->>B: runs the JavaScript: reads /rate, draws the screen
  end

  rect rgba(128, 128, 128, 0.1)
    Note over U,A: 2. The screen fills in
    B->>A: GET the tracks to rate
    A->>B: JSON
    B->>B: draws the tracks
  end

  rect rgba(128, 128, 128, 0.1)
    Note over U,A: 3. Another screen
    U-->>B: clicks on Profile
    B->>B: changes the address
    B->>H: GET the code of this screen, the first time it opens
    H->>B: the file
    B->>B: swaps the screen
    B->>A: GET the profile
    A->>B: JSON
  end
```

## Leaving the app, and coming back

To connect Spotify, the browser leaves the app for Spotify's page: the program stops, and its memory is gone. Spotify
sends it back to `/spotify/callback`, which loads the app anew. The address is the only thing Spotify can hand over, so
the one-time `code` and the `state` come in it. The app moves them to its memory and replaces the address at once, so that
the browser's history does not keep them. The API then ends the exchange
([the backend's side](https://github.com/ychab/museflow/blob/main/docs/technical/oauth-flows.md)).

## See it yourself

Run `pnpm build && pnpm preview`, then, in another terminal:

```bash
curl http://127.0.0.1:3000/
```

The answer has no sentence in it: a title, and links to the files. The text you see in the browser was written by the
JavaScript. Ask for `/rate` and you get the same answer, byte for byte.

## What follows from it

- **The host must answer every address with `index.html`.** Otherwise a reload on `/rate` is a `404`: the file does not
  exist, only the JavaScript knows that screen. So the
  host never answers `404` for an address no screen knows: the app says it itself.
- **A screen's code can fail to arrive**: no network, or a new version replaced the file. The app stays, and the screen says
  so, with "Try again", which loads the page again and so brings the files of a new version. The router does not reload
  by itself, and "Try again" does nothing while the browser reports no network: the browser's error page would replace
  the app. A limit: with a network but the host out of reach, "Try again" still does that.
- **Nothing in the app is secret.** Everyone can read its code. A check in the app is a courtesy to the user; the API's is
  the one that protects.
- **The app may be older than the API.** A tab left open for a week runs last week's code: an API change must not break it.
- **Reloading the page empties the memory.** What must survive goes in the URL, in the browser's storage, or to the API. The address shown by "Check your mailbox" is in `sessionStorage`, a store of one tab: it survives a reload, and a link to the screen opened elsewhere does not have it.
- **The app and the API have two different addresses**, so the browser asks the API whether this page may read its answers:
  that is CORS ([ADR 0006](../adr/0006-hosting-and-domains.md)).

## Where it is in the code

| Step | File |
|---|---|
| The nearly empty page | `index.html` |
| The start of the program | `src/main.tsx` |
| From an address to a screen | `src/routes/` |
| An address no screen answers | `src/router.ts`, `src/ui/NotFoundScreen.tsx` |
| The screens | `src/features/` |
| A screen whose code did not arrive | `src/router.ts`, `src/lib/downloadFailure.ts` |
| What shows for any error of a screen, this one or a bug | `src/ui/ScreenError.tsx` |
