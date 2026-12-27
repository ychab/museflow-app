---
title: "0006. Static hosting, app. and api. subdomains, a strict CSP"
---

- **Status:** Accepted
- **Date:** 2026-12-04
- **Decided by:** owner

## Context
The app compiles to static files (HTML, JavaScript, CSS). They can be served by the backend's nginx proxy, on the
same origin as the API, or by a static host of their own. The showcase should look like a modern production setup,
and the mobile apps will call the same API later (ADR 0002).

## Decision
- The app is deployed on a **static host**, apart from the API. Each deploys on its own.
- Both live under **one domain**: `app.<domain>` and `api.<domain>`. The domain is bought at the first deployment.
  Locally: `http://127.0.0.1:3000` (app, the backend's default `MUSEFLOW_WEB_BASE_URL`) and `http://127.0.0.1:8000`
  (API). A loopback IP, not `localhost`: Spotify refuses `localhost` in an `http` redirect URI, and the backend
  allows that origin only (ychab/museflow@6e1fc49e). The e2e stack serves the API on `127.0.0.1:8010`.
- The API answers the app's origin through **CORS**, without credentials (the tokens travel in the `Authorization`
  header, ADR 0007).
- The static host sends a **strict Content-Security-Policy** with the page: scripts and styles from the app's own
  origin only, no inline script, no `eval`, network calls to the API origin only, no framing, along with
  `Referrer-Policy: no-referrer` (the pages of the email links hold a secret, ADR 0007). Its configuration lives
  in this repository and an e2e test checks the header.

### CORS and CSP, in short
CORS is sent by the API: it tells the browser which other origins may read its responses. The CSP is sent with the
page: it tells the browser what the page itself may run and contact. With tokens held by JavaScript, an injected
script (XSS) runs inside the app, with the right origin, so CORS lets it through; the CSP is what stops it from
running, or from sending a token elsewhere.

## Alternatives
- **Same origin, served by the backend's nginx**: no CORS, one certificate, and httpOnly cookies are easy. Turned
  down: one server for everything is a weaker showcase, and couples the app's releases to the backend's.
- **Unrelated domains** (e.g. a `github.io` page and the API elsewhere): nothing to buy, but browsers block
  third-party cookies, which closes the httpOnly cookie option for good. Large companies use unrelated domains to
  isolate untrusted content (`githubusercontent.com`) or for public developer APIs (`googleapis.com`), not between
  their own app and API (`dashboard.stripe.com` / `api.stripe.com`).

## Consequences
- Backend settings, as a ticket on MuseFlow: the app's origin in `BACKEND_CORS_ALLOW_ORIGINS` and in
  `MUSEFLOW_WEB_BASE_URL` (the base of the email links), its `/spotify/callback` in `SPOTIFY_REDIRECT_URIS`. The job
  routes answer the job in their body, and the headers the app reads (`Retry-After`) are already exposed.
- The backend fixes four pages of the app, whose URLs it sends: `/spotify/callback` (the OAuth redirect),
  `/register/confirm`, `/password/reset/confirm` and `/email/confirm` (the email links, ADR 0007).
- `app.` and `api.` are two origins but one *site*: a refresh token in an httpOnly cookie stays possible later
  without fighting third-party cookie blocking.
- The API URL is configuration, never hard-coded.
- HTTPS for the API is ychab/museflow#309.
