---
title: "The canonical feature"
---

The registration and the login are the model every other feature copies. This page follows one click through the layers of
[ADR 0017](../adr/0017-code-layering.md). New to React? Read [A screen is a function](../concepts/screens.md) first.

## A click on "Log in"

```mermaid
sequenceDiagram
  actor U as User
  participant S as LoginScreen
  participant H as useLogin
  participant A as api/
  participant W as SessionWatcher
  participant G as guards

  U-->>S: clicks
  S->>S: Form checks the fields
  S->>H: logIn(email, password)
  H->>A: userLogin(), the generated client
  alt refused
    A->>H: ApiError, with its code
    H->>S: failure: ErrorBlock shows its text
  else accepted
    H->>A: openSession(tokens)
    A->>W: the session changed
    W->>G: ask the guards again
    G->>U: a logged-in user leaves /login: Discover
  end
```

No code says "after the login, go to Discover". The guard of `/login` refuses a logged-in user, and that is enough. The same
path serves a logout, a session the API ended, and what another tab did.

## Each layer, and its counterpart

| File | What it does | In the backend |
|---|---|---|
| `routes/login.tsx` | binds the URL to its guard and its screen | a FastAPI route and its `Depends` |
| `features/auth/guards.ts` | says who may open a screen | a dependency such as `get_current_user` |
| `features/auth/LoginScreen.tsx` | what the user sees | a template |
| `features/auth/data/useLogin.ts` | one action, whether it runs, how it failed | a use case |
| `api/generated/` | one function per route of the API | a generated client |
| `api/http.ts`, `api/session.ts` | the token on each call, its renewal | an `httpx` client with its authentication |
| `ui/` | the form, the field, the error block, the button that waits, for every feature | |
| `i18n/locales/` | the texts, in three languages | the `.po` files |

## Errors

The screen never decides what an error says.

1. `request.ts` throws an `ApiError`, with the API's `code`.
2. `failure.ts` turns it into a `Failure`: the code, the time to wait, the refused fields. No answer at all gives `network`.
3. `Form` puts it in its place: a refused field under it, anything else in a block above the button, a refused
   field the form does not show included.
4. `ErrorBlock` translates `error.code.<code>`. A code with no text shows "Something went wrong on our side".

**To support a new code, add its text to the three language files.** Nothing else.

## Copy it for a new feature

1. `features/<name>/data/use<Action>.ts`: one hook per call, which gives `isPending` and `failure`.
2. `features/<name>/<Name>Screen.tsx`: `Screen`, `Heading`, `Form`, `TextField`, `ErrorBlock` from `ui/`, and `PendingButton` for an action outside a form.
   An action the AI is paid for says it: the `paid` prop of `Form`, or `PaidButton`, and the route places `Renewal` to
   hand it the renewal date.
3. `routes/_app.<path>.tsx` for a screen behind the login. `routes/_app.tsx`, the parent of all of them, guards them and
   shows the four entries around them, without adding to their address: `_app.rate.tsx` is `/rate`
   ([how](../concepts/screens.md#the-frame-around-the-screens)). A screen below an entry takes a `back` link from `Screen`.
   If its address does not start with the entry's, add it to the entry's `below` in `ui/AppFrame.tsx`, so that the entry stays marked: an address there covers
   those that start with it.
   When its address extends the entry's, rename the entry's route to `.index`, or it would show in place of the new
   screen: `/profile/build` made `_app.profile.tsx` into `_app.profile.index.tsx`. A screen of a logged-out user stays out of `_app`: `routes/<path>.tsx`.
   So does a screen that needs a login but shows no entries, as `routes/connect.tsx`, with `requireSession` of its own.
   `_app` also sends a user without Spotify to `/connect`.
   A screen open logged in or not follows `routes/privacy.tsx`, which shows the entries only once logged in.
4. The texts, in the three languages.
5. An e2e test of the journey, then unit tests of the errors only.

## Traps already met

- **A parameter of the URL comes from anyone.** `/login?redirect=…` goes through `internalPath`: a link must not send the
  user to another site after the login. And `validateSearch` must answer `undefined` for a refused parameter: leave it out,
  and the router keeps the raw value.
- **A screen that leaves is still there for an instant.** In an e2e test, wait for the next screen's title before filling a
  field that both have.
- **The API names a field its own way.** The login's `username` is the screen's `email`: the hook of `data/` translates it, or
  the error shows in the wrong place.
- **Offline, TanStack Query waits without a word.** `queryClient.ts` turns this off: the call fails, and the user reads why.
