---
title: "Try the app"
---

```
pnpm demo            # the app, on http://127.0.0.1:3000
pnpm backend:down    # at the end: stops the backend and drops its data
```

```mermaid
flowchart LR
  you["You"] --> app["The app<br/>:3000"] --> api["The real MuseFlow API<br/>:8010"] --> db["A database of its own"]
  api --> wiremock["Spotify and OpenRouter,<br/>played by WireMock"]
  api --> mailpit["Every email<br/>:8035"] --> you
```

It is the backend's own code, at the commit the app targets, with a database that starts empty. Your MuseFlow account is
not in it, nothing is paid, and no email leaves the machine.

An account is ready: `ada@example.com`, password `fictional-password`. You can also register any `@example.com`
address: its email arrives on `http://127.0.0.1:8035`. The API sends 5 emails an hour; `pnpm backend:down` resets the count.

`pnpm test` and `pnpm test:e2e` use the same stack and stop it at the end: the data of the demo goes with it.

## What to try today

| Do this | You should see |
|---|---|
| Open the app logged out | the login screen |
| Log in with a wrong password | an error above the button, the email still there |
| Log in, then reload the page | still logged in |
| Open `/account` logged out, then log in | the account, not the home page |
| Log out from the account, then log in | the home page, not the account |
| Register an address, open the link of its email, choose a password | logged in at once |
| Open that link a second time | an error that says what to do |
| Register an address, then "Change the address" | the address still in its field |
| Reload "Check your mailbox" | the same screen, on `/register/sent`, with your address |
| Go through the login with the Tab key alone | a visible outline on each field and each button |
| Go from one screen to another | the title of the tab follows |
| Change the language on the registration screen | every text changes, and the email comes in that language |
| Open two tabs, log out in one | the other one goes back to the login |
| Slow the network down (F12, Network), then log in | the button says "One moment…" and cannot be pressed again |
| Logged in with two tabs on `/account`, change the value of `museflow.refreshToken` (F12, Application), then reload one | both say the session has ended, and a login leads back to `/account` |

There is no music yet: the screens that connect Spotify and import a history come with wave 1. The history to import will
be the fictional one of the backend, `.e2e/museflow/e2e/assets/streaming-history.zip`.
