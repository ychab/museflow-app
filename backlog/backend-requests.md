# Requests to the backend

Changes to the MuseFlow API that would make the app simpler or safer. Each entry gets its issue on ychab/museflow, opened by
the agent (the owner's rule, 2026-12-26); the owner decides there what is built. Until then, the app works with the API as
it is.

An agent that meets friction with the API (a missing field, an error it cannot tell apart, a workaround it had to
write) adds an entry here, with the ticket that met it, opens the issue (no duplicate, the cause confirmed, the milestone
`frontend-app`), then carries on with the smallest workaround and a comment
pointing to the entry.

**Review of 2026-12-11**, against `main` at ychab/museflow@d08826cb (OpenAPI 4.0.0), with the app's ADRs in mind:
static app on `app.<domain>` / `http://localhost:3000`, API cross-origin with CORS and Bearer tokens (ADR 0006, 0007),
FR + EN UI (ADR 0003), a client generated from `openapi.json` (ADR 0004), e2e tests on the real stack with WireMock
and Mailpit, no external call (ADR 0005). Priorities: **P1** blocks the foundations or wave 1, **P2** saves real
client work or a later rework, **P3** polish or later.

## What already works well for a client
Stable `JobErrorCode` with `retry_at` on failed jobs; a discriminated job union (`kind` as `const`); errors declared
per route; `Retry-After` on job polling; link secrets in the URL fragment; cursor pagination for the tracks; another
user's object as a `404`; a committed `openapi.json` with a staleness test. Entries 1 and 7 below ask to extend
patterns the API already has.

## Requests

The backend turned the accepted entries into issues of the `frontend-web` milestone (2026-12-11), all closed on
2026-12-13 (ychab/museflow@bd431dbe). **Second review on 2026-12-26**, against `main` at ychab/museflow@53f3fa97: every
request is shipped or answered. Entry 29 came with the Profile screen, and was shipped on 2026-12-27.

| # | P | Request | Status |
|---|---|---------|--------|
| 1 | P1 | A stable error code per problem | done: ychab/museflow#498 |
| 2 | P1 | `422` declared as `ProblemDetails`, as it is answered | done: ychab/museflow#499 |
| 3 | P1 | Dev settings for a browser client on `localhost:3000` | done: ychab/museflow#500 |
| 4 | P1 | An offline stack for a client's e2e tests, Spotify OAuth included | done: ychab/museflow#501 |
| 5 | P1 | Which providers the user has connected | done: ychab/museflow#502 |
| 6 | P1 | Provider links on the tracks of a playlist | done: ychab/museflow#502 |
| 7 | P2 | A user locale, for the emails and the LLM prose | done: ychab/museflow#504 |
| 8 | P2 | Provider URLs in the links, not only provider IDs | done: ychab/museflow#502 |
| 9 | P2 | Named job schemas, and the precise job of each `202` | done: ychab/museflow#499 |
| 10 | P2 | `Retry-After` documented where it is sent | done: ychab/museflow#499 |
| 11 | P2 | Readable `operationId`s | done: ychab/museflow#499 |
| 12 | P2 | A request ID on every response | done: ychab/museflow#503 |
| 13 | P2 | The taste profile of a playlist by name | done: ychab/museflow#502 |
| 14 | P3 | The journey state of a user in one read | declined: entry 5 plus the extra reads suffice |
| 15 | P3 | The archive size limit visible to the client | done: ychab/museflow#499 (in the field description) |
| 16 | P3 | Spotify development mode: tell an account not allowed apart | done: ychab/museflow#505 |
| 17 | P3 | Security headers on the API's responses | done: ychab/museflow#506 |
| 18 | P3 | Later, not now | covered by ychab/museflow#401 and #343, or not planned |
| 19 | P1 | Web Push when a job ends | done: ychab/museflow#623 (the subscription), ychab/museflow#535 (the send) |
| 20 | P2 | Play a track on the user's device | done: ychab/museflow#343, with the position and the duration |
| 21 | P2 | The share of the budget a paid job is likely to use | declined (2026-12-25): the button says the action uses the budget, ychab/museflow#554 |
| 22 | P2 | The dominant genre of a playlist | done: ychab/museflow#553 |
| 23 | P2 | Album covers, in two sizes | done: ychab/museflow#546 |
| 24 | P2 | A playlist name fit to be shown | done: ychab/museflow#558 |
| 25 | P2 | The client's settings kept on the account | done: ychab/museflow#559 |
| 26 | P3 | A playlist's score from its ratings | declined: the app computes it, ychab/museflow#561 |
| 27 | P3 | The copy of a playlist at the provider made optional | dropped by the owner (2026-12-26), the copy stays: ychab/museflow#562, to close |
| 28 | P2 | The current step of a running job | done: ychab/museflow#560 |
| 29 | P3 | The dates of an era as fields | done: ychab/museflow#638 |
| 30 | P1 | An allowed origin that a browser really sends | done: ychab/museflow#637 |
| 31 | P2 | A history upload longer than the access token lasts | to open (ticket 0050), see below |
| 32 | P2 | Moods among the genres of a profile | to open (ticket 0053), see below |

### 1. A stable error code per problem — P1
Every `Problem` answers `type: about:blank`, so a client can only switch on the status and the English `detail`,
which may change. The app translates every error (ADR 0003), and several problems share a status:
- `401`: invalid credentials, token expired, session ended, could not validate credentials;
- `403`: inactive account, current password wrong;
- `409`: email already registered, provider not connected, job already active, profile build in progress, profile
  already exists, profile not ready, rated-only mismatch, no seed, empty library;
- `429`: too many attempts, LLM budget used up;
- `503`: email not sent, rate limiter down, provider rate limited.

**Proposal:** a `code` field in `ProblemDetails`, an enum declared in the schema like `JobErrorCode` (one value per
`Problem`, plus `validation_error`, `unexpected`), or a `type` URI per problem. The `code` mirrors what jobs already do,
so the client handles a failed request and a failed job the same way.

**Backend answer (2026-12-11):** a `code`, not a `type` URI per problem.

### 2. `422` declared as `ProblemDetails`, as it is answered — P1
`handle_validation_error` answers a `ProblemDetails` with `errors`, but most routes still declare FastAPI's default
`422: HTTPValidationError` (e.g. `POST /users/register`, `/users/login`, `/playlists/discovery`); a few declare
`ProblemDetails` (`POST /users/me/email`, `GET /tracks`). The generated client then types the body wrongly.

**Proposal:** declare `422: ProblemDetails` on every route (override the default validation response once, app-wide),
and drop `HTTPValidationError` and `ValidationError` from the schema.

### 3. Dev settings for a browser client on `localhost:3000` — P1
`.envrc` sets `MUSEFLOW_WEB_BASE_URL=http://localhost:3000` but no CORS origin nor Spotify redirect: a browser on that
origin is refused, and cannot connect Spotify.

**Proposal:** `.envrc`: `BACKEND_CORS_ALLOW_ORIGINS=["http://localhost:3000"]`,
`SPOTIFY_REDIRECT_URIS=["http://localhost:3000/spotify/callback"]`; `.env.example` shows the deployed form
(`https://app.<domain>`). Cleanup on the way: `Set-Cookie` and `Access-Control-Allow-Headers` in
`BACKEND_CORS_ALLOW_HEADERS` are response headers, meaningless in a request's allow-list.

### 4. An offline stack for a client's e2e tests, Spotify OAuth included — P1
ADR 0005: the app's e2e tests run the real stack (API, workers, relay, database, Redis, RabbitMQ) with no external
call. The `test` profile starts WireMock and Mailpit, but the API and the workers keep the real Spotify and OpenRouter
URLs, and the stubs lack the OAuth flow a browser goes through: the app opens `authorization_url`, the provider sends
the browser back to `redirect_uri?code=…&state=…`, the app posts both to `connect/complete`, the API exchanges the code.

**Proposal:**
- one command (a compose profile or override, e.g. `make up-e2e`) starting the whole stack with
  `SPOTIFY_BASE_URL`, `SPOTIFY_AUTH_ENDPOINT`, `SPOTIFY_TOKEN_ENDPOINT` and the OpenRouter base URL pointed at
  WireMock, no secret needed, and the settings of entry 3;
- stubs: `GET /authorize` answering a `302` to the `redirect_uri` with a fixed `code` and the `state` echoed (WireMock
  response templating), `POST /api/token`, and whatever the API reads of the user's Spotify profile;
- the stubs of the wave 1 journey: catalogue search, playlist creation and its items; the OpenRouter calls of an
  enrichment, a profile build and a discovery playlist, deterministic so that a test can assert the playlist;
- a way to make the enrichment of the shared catalog run in the test (it is now scheduled, paid by the service:
  ychab/museflow@0359875d), or a profile build that does not wait for it.

**Backend answer (2026-12-11):**
- **Enrichment:** no new trigger. `make e2e-enrich` writes the tags of the fictional history in SQL: deterministic, no
  LLM, free (in SQL since 2026-12-27, ychab/museflow#477). The e2e tests seed the catalog's tags this way rather than
  through OpenRouter stubs of the enricher.
- **OAuth, a network trap:** `SPOTIFY_AUTH_ENDPOINT` is opened by the browser, which must reach `localhost:<port>`;
  `SPOTIFY_TOKEN_ENDPOINT` is called by the API, inside the compose network. Two host names for one WireMock: settled
  in issue D.
- **Stubs:** the e2e stubs live in the backend, as they follow its adapters, apart from the integration tests' ones.

### 5. Which providers the user has connected — P1
Nothing tells the app whether Spotify is connected: it learns it from a `409` "connect first" when a paid job is
posted. The home screen needs it to show "Connect Spotify" or not, and a settings screen to show the connection.

**Proposal:** `GET /users/me` holds `providers: [{"provider": "spotify", "connected_at": "…"}]` (or a
`GET /providers` listing them). A disconnect route can wait (entry 18).

**Backend answer (2026-12-11):** "connected" does not mean "valid". A user who revokes the app on Spotify's side still
shows as connected; the app learns it from the error code of a job (or a request) and must offer to connect again.

### 6. Provider links on the tracks of a playlist — P1
`TrackResponse` carries `provider_links`, `PlaylistTrackResponse` does not. Rating a discovery playlist is the core of
the journey, and the user listens to a track before rating it: the app has nothing to open.

**Proposal:** `provider_links` on `PlaylistTrackResponse`, as on `TrackResponse`.

### 7. A user locale, for the emails and the LLM prose — P2, owner decision
The UI speaks French and English (ADR 0003), but the account has no language: the emails are English, and the prose
the LLM writes (the profile's `musical_identity_summary`, era labels, life phase insights, a playlist's `reasoning`)
is in English (`profilers/openrouter/client.py`: "2-3 sentences in English"). The first users are French speakers.

**Proposal:** a `locale` on the user (`fr` or `en`), set at registration from the client's language (in
`UserRegisterRequest`, since the confirmation email itself must be in it), changeable through `/users/me`; the emails
use it, and the paid jobs write their prose in it. Cheap now while the single migration is still regenerated; a
rework once users exist. Whether the prose follows the user's language is a business call for the owner.

**Owner decision (2026-12-11):** yes. **Backend (ychab/museflow#504):** `en` by default; a profile built before a
change of locale stays in its language until rebuilt.

**Owner decision (2026-12-11):** yes. A `locale` (`fr` or `en`) on the account, set at registration from the app's
language and changeable afterwards; the emails and the LLM prose follow it.

### 8. Provider URLs in the links, not only provider IDs — P2
`TrackProviderLinkResponse` gives `provider_id`, and `PlaylistResponse` a `provider_id`: the client must build
`https://open.spotify.com/track/<id>` itself, a provider's URL scheme hard-coded in the client, against the vendor
independence the backend keeps (product principle 5).

**Proposal:** a `url` beside each `provider_id` (track links, playlists), built by the provider adapter.

### 9. Named job schemas, and the precise job of each `202` — P2
`GET /jobs` answers a schema named
`PageResponse_Annotated_Union_TrackHistoryImportJobResponse__…_FieldInfo_annotation_NoneType__required_True__discriminator__kind____`,
which becomes a type name in the generated client. Each queuing route (`POST /tracks/streaming-history`,
`/taste-profiles`, `/playlists/*`) declares the whole union, though it always answers one kind.

**Proposal:** a named `JobResponse` union (e.g. an annotated alias with a `title`, or a `RootModel`), used as
`PageResponse[JobResponse]` and by `GET /jobs/{job_id}`; each queuing route declares its own job response
(`TrackHistoryImportJobResponse` for the import).

### 10. `Retry-After` documented where it is sent — P2
The queuing routes and `GET /jobs/{job_id}` send `Retry-After` (seconds) while a job runs, but the schema does not
declare it, so the client cannot know it from the contract. The `429`s send it as an HTTP date: both forms are valid
and the client parses both; worth a line in the docs.

**Proposal:** declare the header on those responses.

### 11. Readable `operationId`s — P2
`user_register_api_v1_users_register_post` becomes the name of the generated function, of the test mocks and of the
docs.

**Proposal:** FastAPI's `generate_unique_id_function` returning the route `name` (`user_register`, `job_get`), which
the routes already set and keep unique. `DELETE /users/me` is named `user`: `user_delete` would read better.

### 12. A request ID on every response — P2
When a request fails, the app shows a generic error; with an ID the user can report it, and the owner finds the logs
and the trace. Timely with the observability epic (ychab/museflow#470).

**Proposal:** an `X-Request-ID` response header (the trace ID, or a generated one), in the logs and the trace,
listed in `BACKEND_CORS_EXPOSE_HEADERS`; accept the client's own if sent.

### 13. The taste profile of a playlist by name — P2
`PlaylistResponse.profile_id` is a UUID, but the profile routes take the profile's `name`
(`GET /taste-profiles/{name}`) and the discovery input `profile_name`. To link a playlist to its profile, the app must
list every profile.

**Proposal:** `profile_name` in `PlaylistResponse` (kept as it is), or every profile reference by name.

### 14. The journey state of a user in one read — P3
The home screen depends on where the user is: Spotify connected, history imported, a profile built, playlists made,
a job running. Today: `/users/me`, then `/jobs`, `/taste-profiles`, `/playlists`, `/tracks` with `limit=1`.

**Proposal:** with entry 5, the app can live with the extra reads; a `GET /users/me/summary` (counts of tracks,
unrated tracks, profiles, playlists; the active jobs) would make it one. Only if cheap.

### 15. The archive size limit visible to the client — P3
`MUSEFLOW_HISTORY_UPLOAD_ARCHIVE_MAX_SIZE_MB` (100 by default) is known only by a `413` after the upload, which on a
phone may be long.

**Proposal:** the limit in the `archive` field's description of the schema, or in a small public `GET /config` with
the other limits a client checks before sending.

### 16. Spotify development mode: tell an account not allowed apart — P3, to verify
In development mode, Spotify serves only the accounts added to the app's dashboard. A family member not added yet goes
through the OAuth, then is refused by the Web API (a `403`, to be checked). The app should say "ask the owner to add
your Spotify account", not "the provider failed".

**Proposal:** check the behaviour, and give it its own problem and job error code if it is distinct.

### 17. Security headers on the API's responses — P3
The nginx proxy adds none. With JSON only, the useful ones are `X-Content-Type-Options: nosniff` and
`Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, then `Strict-Transport-Security` with HTTPS
(ychab/museflow#309).

### 19. Web Push when a job ends — P1 for the journey, not for wave 1
**Owner decision (2026-12-14):** the app tells the user that a long job (history import, taste profile build,
playlist) is over by a push notification, as other apps do; an email would go unread. Nothing tells the user today:
the API's emails cover the account only. The app is installable (a PWA, ADR 0014): Web Push works in the browser on
Android and desktops, and on an iPhone once the app is added to the home screen (iOS 16.4 and later).

**Contract agreed with the backend (2026-12-25)**, which replaces the first proposal (a registry per user and device):
- **A subscription belongs to the session**, one at most, and goes with it (logout, password reset, ended session). An
  endpoint is unique: a `PUT` takes it from any other session, another user's included (a shared browser, a logout
  made offline).
- Routes on the current session:
  - `GET /users/me/push-subscription/public-key`: the VAPID public key;
  - `PUT /users/me/push-subscription` `{endpoint, keys: {p256dh, auth}}`: `204`, creates or replaces, idempotent;
  - `DELETE /users/me/push-subscription`: `204`, no body, also without a subscription.
- Two problem codes: push not configured, and an endpoint refused (outside the allow-list of push services).
- The message holds `{kind, job_id, status}` only, `status` being `done` or `failed`; the client writes the text, in its
  language. It goes to every live session of the user, not only the one that started the job, and waits up to 24 hours
  for a device switched off.
- A `404` or `410` from the push service deletes the subscription. A failed send never changes the job.
- A native app will add a `channel` (`web_push` by default) for its FCM or APNs token: a wrapped app has no Web Push in
  its web view.

ychab/museflow#401 (SSE) stays useful and is complementary: it shows the progress while the app is open; the push
tells the user when it is closed.

### 20. Play a track on the user's device — P2
**Owner's wish (2026-12-17, ticket 0003):** a tap on a track plays it without leaving the app, then the user rates it.
`RateTrackUseCase.play` does it for the CLI already, and the scope (`user-modify-playback-state`) is already asked.

**Proposal:** way B of ychab/museflow#343, `POST /tracks/{track_id}/play`, with a problem code of its own for "no active
device" and for "Premium required": the app answers the first by opening Spotify once, the second by the plain link.
A pause route goes with it, as the mockup has a pause button.

**Shipped (2026-12-24)** as `POST /playback/play` (`track_id`, `position_ms`), `POST /playback/pause` and
`GET /playback/duration`. What it asks of the app:
- The app moves the bar with its own clock and pauses just before the end: nothing tells what Spotify really plays.
- To resume or to move in the track, it sends the play again with the position.
- `provider_no_active_device`: opening Spotify is not enough, the user starts a track there, then the app tries again.
- `provider_premium_required`, `provider_playback_refused`: the link to the track. Never tried on a free account yet
  (ychab/museflow#613).

### 21. The share of the budget a paid job is likely to use — P2
The owner wants every paid button to say what it costs ("~3% of the budget"). `GET /llm-budgets` gives the share used
only, and the backend chose on purpose to give no estimate, as a job's cost varies with the library.

**Proposal:** a rough estimated share per kind of paid job, from the user's past runs or a default, clearly named as an
estimate. Without it, the button can only say that the action is paid.

**Declined (2026-12-25), the owner agreeing with the backend:** "~3%" would hardly change what the user decides. The app
says in fixed text that an action uses the budget, and reads `GET /llm-budgets` again when the job ends. To reopen if
users are surprised by the limit, with the median of the past runs per kind of job.

### 22. The dominant genre of a playlist — P2
**Owner decision (2026-12-17, ticket 0003):** outside playback, a screen takes its colour from the dominant genre. The
genres are on `TrackResponse`, not on `PlaylistTrackResponse` nor on the playlist itself.

**Proposal:** `dominant_genre` on `PlaylistSummaryResponse`, none while its tracks are not tagged yet: the app then falls
back to a neutral colour.

**Shipped (2026-12-18)**, set once when the playlist is created: none stays none, so the neutral colour does too.

### 23. Album covers, in two sizes — P2
Sizes, places and display rules are in the comment on ychab/museflow#546.

**Shipped (2026-12-22)** as `GET /tracks/covers`, apart from the lists: the app shows a placeholder first, and asks
again for a track left out of the answer. A playlist gives its cover through `cover_provider_id`.

### 24. A playlist name fit to be shown — P2
Met while drawing the journey (ticket 0003). Without a `title`, a discovery playlist is named
`[MF] - <suggested name> - 2026-12-17T10:00:00+00:00` (`playlist_discovery_create.py`), and `name` is all the API gives:
the app would show the prefix and the timestamp, or cut them off by guessing the format.

**Proposal:** the advisor's suggestion in a field of its own (e.g. `title`) on `PlaylistSummaryResponse`, whatever the
name at the provider.

**Shipped (2026-12-19):** `title` replaces `name`.

### 25. The client's settings kept on the account — P2
**Owner's wish (2026-12-18, ticket 0003):** a user who changes phone, or opens the app on a desktop, finds their
settings back. The app has settings of its own: the rating mode (Swipe or Precise), the theme (follow the device,
light, dark), later others. Only the locale lives on the account today.

**Proposal:** a small free-form object of client settings on the account, read with `GET /users/me` and written with
`PATCH /users/me` (which takes the locale already), validated in size only, the client owning its keys; or typed
fields per setting if the backend prefers a strict schema. Device-bound choices (the push permission) stay on the
device.

**Shipped (2026-12-25)** as `client_settings`: 32 text values at most, merged at each `PATCH`, `null` removing a key.
The meaning of a key never changes: another one is added.

### 26. A playlist's score from its ratings — P3
**Owner's idea (2026-12-18):** once every track of a playlist is rated, their mean is a score of the playlist, beside
the verdict. To judge in use: it may only duplicate the verdict. The app can compute it from `PlaylistResponse`; a
backend figure matters only if the advisor or the stats use it.

### 27. The copy of a playlist at the provider made optional — P3
**Owner's idea (2026-12-18):** once the app plays and pauses the tracks itself (entry 20), a discovery no longer needs
its playlist in the user's Spotify library. Creating it there could become a choice of the user, per playlist or as a
setting.

**Dropped (owner, 2026-12-26):** the copy stays, always. MuseFlow recommends, it is not a player: listening is the
provider's work. Playback in the app only serves the rating.

### 28. The current step of a running job — P2
**Owner's remark (2026-12-18, ticket 0003):** the app cannot follow the making of a playlist. Partly true: polling
`GET /jobs/{job_id}` gives the status (`pending`, `running`, `done`, `failed`) and `started_at`, nothing in between, so
the mockup draws an indeterminate bar. The worker publishes the steps to `ProgressPort` (strategy, search, picks,
playlist created; the periods of a build; the batches of an import), read by the log adapter only.

**Proposal:** the last progress event on the job's read (`progress: {step, attempt, done, total}`), enum values the
client words itself, a count where the step has one. Lighter than the stream of ychab/museflow#401, with the same events.

**Shipped (2026-12-25).** A count for the periods of a build and the tracks of an import (a real bar), none for a
playlist (its step in words, over an indeterminate bar). `progress` is often `null`: the app then shows the
indeterminate bar alone. A discovery may go back to an earlier step (`attempt`): never draw its steps as a checklist.

### 29. The dates of an era as fields — P3
Met while drawing the Profile screen (ticket 0003). `time_range` is a text written by the LLM ("2014-02-03 to 2016-08-31",
sometimes without dates): the app must find the dates in it to write them in the user's language.

**Proposal:** `started_on` and `ended_on`, null when unknown. Until then, the app reads the dates out of the text and
shows none when there are none.

**Backend answer (2026-12-27):** both fields are always set, the code knows them as it cuts the periods, and
`time_range` is gone: the app has no date to read out of a text. A profile built before `logic_version` v2.6 lacks the
fields and must be rebuilt.

### 30. An allowed origin that a browser really sends — P1
Met by ticket 0008 (2026-12-26), at ychab/museflow@3eab9c22. `BACKEND_CORS_ALLOW_ORIGINS` is a list of `HttpUrl`, and
`api/main.py` gives `str(origin)` to the CORS middleware: Pydantic adds the root path, so `http://127.0.0.1:3000` becomes
`http://127.0.0.1:3000/`. A browser never sends that slash: every origin listed by its URL is refused (`400 Disallowed CORS
origin`), on the e2e stack today and in production tomorrow. Only `"*"` works.

```
curl -i -X OPTIONS http://127.0.0.1:8010/api/v1/users/register \
  -H "Origin: http://127.0.0.1:3000" -H "Access-Control-Request-Method: POST"
```

**Wanted:** the origins without their trailing slash (`str(origin).rstrip("/")`), and a test that sends a preflight from a
listed origin.

**Shipped** on 2026-12-27 in ychab/museflow@75fb9a37, now the pinned commit. The workaround (`"*"` on the e2e stack) is gone:
the browser tests run with the app's origin listed by its URL, as in production.

### 18. Later, not now — P3
Noted to avoid surprises, none needed for wave 1:
- a route to disconnect a provider, without deleting the account;
- the list of the user's sessions (devices), and logging out the others (ychab/museflow#547, in its backlog);
- the user's data export through the API (the CLI has it);
- job progress pushed through SSE (ychab/museflow#401): polling at `Retry-After` is enough for wave 1;
- playing a track from the client (ychab/museflow#343, done since: entry 20).

### 31. A history upload longer than the access token lasts (2027-01-01, ticket 0050)
`POST /tracks/streaming-history` checks the access token, which lasts 15 minutes (`JWT_EXPIRE_MINUTES`), before it reads
the body, but nginx receives the whole body before the API sees the request (`proxy_request_buffering on`). A file of 100 MB over a slow phone connection, under about 1 Mbit/s, takes longer: it is refused
(`access_token_expired`) once entirely sent. The app renews the token right before the upload and, refused, sends the file
once more (`src/api/http.ts`), to no use in this case.
Asked: the token checked when the request arrives, for instance with no request buffering on this route of the proxy, or
an upload allowed to outlast the token.

### 32. Moods among the genres of a profile (2027-01-01, ticket 0053) — P2
`GET /taste-profiles/{name}` describes `core_identity` and `current_vibe` as "The genres of …, weighted", but the profiler
also puts `MoodTag` values in them (`profilers/openrouter/schemas.py`, the `mood` tier of `_WEIGHT_TIERS`). The app leaves
out of its genre lists every value of `MoodTag` (`features/profile/data/useProfile.ts`).
Asked: the moods in fields of their own, or a description that says the two are mixed.
Issue: not opened yet, the loop cannot reach GitHub's issues.

### 33. The fake Spotify serves its covers from a made-up host (2027-01-02, ticket 0055) — P3
On the e2e stack, `GET /tracks/covers` answers addresses on `https://img.example.com`. The app's security policy only lets
in the images of Spotify (`https://i.scdn.co`): no cover shows under `pnpm qa`, and every e2e test rewrites the answer
(`tests/e2e/test.ts`).
Asked: stub covers on `https://i.scdn.co`.
Issue: not opened yet, the loop cannot reach GitHub's issues.

### Follow-ups on the milestone's plans (2026-12-12)
Read against the plans of the `frontend-web` issues. Status: all five are in the issues' plans (checked on
2026-12-13; #503 closed with the allow-list). Only the first one matters for wave 1; the others are precisions.
1. **#498, the errors the app needs most are outside `PROBLEMS`.** `dependencies.py` raises plain `HTTPException`s
   for *Token has expired*, *Could not validate credentials*, *Session has ended*, the `403` *inactive* and the `400`
   *Redirect URI not allowed*. ADR 0007 rests on telling `token_expired` (refresh silently) from `session_ended` (log
   out). They need a `code` too, and so do Starlette's `404` and `405`.
2. **#504, changing the locale needs a route.** The plan says "editable through `/users/me`", but there is no
   `PATCH /users/me` any more, only `GET` and `DELETE`. Unlike the email or the password, it should not ask for the
   current password.
3. **#504, the locale given at sign-up must survive until the confirmation.** The account is created at the
   confirmation, so the locale is stored with the pending link. And the warning sent to the owner of an address
   already taken goes out in *his* locale, not the one of the person signing up.
4. **#501, a fictional history archive, consistent with the rest.** The e2e journey imports a history, so it needs a
   fictional GDPR zip whose artists match the tags of `make e2e-enrich`. Best kept in
   the backend next to the stubs, fetched by the app at the same pinned SHA.
5. **#503, allow the header on the way in too.** If the app sends its own `X-Request-ID`, it must be in
   `BACKEND_CORS_ALLOW_HEADERS`, not only in the exposed headers, or the CORS preflight refuses the request.

### No backend change, for the record
- The labels of the 166 genres and the moods are the app's job (i18n): the app keeps a label per language and enum
  value of the schema, and a test fails when a value has none.
- API docs disabled in production (`MUSEFLOW_API_DOCS_ENABLED`): no impact, the app reads `openapi.json` from git.
- The login takes a form (`username`, `password`), the OAuth2 password flow: fine for the client.
