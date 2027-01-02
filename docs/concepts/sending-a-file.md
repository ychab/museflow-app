---
title: "Sending a file from a browser"
---

For a backend developer, an upload is a `multipart/form-data` request whose body you read. On the other side of the wire,
three things are less obvious.

## How far it is

`fetch`, which the app uses for every other call, says nothing until the answer arrives. The older `XMLHttpRequest` does:
it emits `progress` events on its `upload` object, with the bytes that have left. There is no such thing in `httpx`, where
you would wrap the body in a generator that counts. So `src/api/upload.ts` uses it for a call that wants its progress, and
hands back the same `Response` as `fetch`: the token, its renewal and the errors work as for any call.

"Left" is not "accepted": at 100%, the API has still to store the file and answer.

## Leaving the page

The request belongs to the page: closed or reloaded, it is cut, and nothing resumes it. A page may ask the browser to
check first (`beforeunload`), which shows its own words, not ours. A move inside the app loads no page, so the browser sees
nothing: the router, the code of the app that changes the screen, holds it, and the app asks with a `<dialog>`, the
browser's own modal window.

## The token

The API checks the token before it reads the body, but the proxy in front of it keeps the whole body first. A token that
expires during a long upload is therefore refused once everything is sent: the app renews it just before it starts.

That only buys the 15 minutes a token lasts ([the session](browser-session.md)). A longer upload is still refused, sent a
second time, then fails: a risk accepted until the API changes.

## In the tests

jsdom, the browser of the unit tests, applies the CORS rules to `XMLHttpRequest`, mocked API included, and the mock only
reports progress once it answers. `tests/unit/import.test.tsx` gives the page the API's origin, and plays the progress
events itself. The e2e test sends a real file from one origin to another.
