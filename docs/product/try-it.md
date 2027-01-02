---
title: "Try the app"
---

There are two ways, each with its own backend:

| | `pnpm qa` | `pnpm demo` |
|---|---|---|
| For | a feature, before its merge | the whole app, now and then, on `main` |
| Backend | a throwaway stack, at the commit the app targets | your development stack, at the branch checked out there |
| Data | fictional, dropped by `pnpm qa:down` | yours, it stays |
| Paid | no | yes: Spotify and OpenRouter are the real ones |

## The throwaway stack

```
pnpm qa             # starts the stack, loads the data, then the app on http://127.0.0.1:3000
pnpm qa:down        # at the end: stops the stack and drops its data
```

`pnpm qa` runs `pnpm qa:up`, then `pnpm qa:data`, then the app. The commands of the stack each run alone too, the logs
and the list from another terminal while the app runs:

| Command | What it does |
|---|---|
| `pnpm qa:up` | starts the stack |
| `pnpm qa:data` | creates `ada@example.com`, `grace@example.com` whose AI budget is used up, and `joan@example.com` without Spotify; password `fictional-password` |
| `pnpm qa:logs` | follows the logs, all of them or one service: `pnpm qa:logs s=app` |
| `pnpm qa:ps` | lists the containers |

```mermaid
flowchart LR
  you["You"] --> app["The app<br/>:3000"] --> api["The real MuseFlow API<br/>:8010"] --> db["A database of its own"]
  api --> wiremock["Spotify and OpenRouter,<br/>played by WireMock"]
  api --> mailpit["Every email<br/>:8035"] --> you
```

It is the backend's own code, with a database that starts empty. Your MuseFlow account is not in it, nothing is paid, and
no email leaves the machine.

You can also register any `@example.com` address: its email arrives on `http://127.0.0.1:8035`. The API sends 5 emails an
hour; `pnpm qa:down` resets the count.

`pnpm test` and `pnpm test:e2e` use the same stack and stop it at the end: its data goes with them.

## The demo, with your data

In your clone of the backend, start the development stack, then start the app here:

```
make up              # in the backend: the API on http://127.0.0.1:8000
pnpm demo            # in the app: http://127.0.0.1:3000
```

You log in with your own MuseFlow account. The app never starts, stops nor fills this stack, and no agent runs the demo.

- The backend's `.env` must name the app, the second value as a JSON list:

  ```
  MUSEFLOW_WEB_BASE_URL=http://127.0.0.1:3000
  MUSEFLOW_BACKEND_CORS_ALLOW_ORIGINS='["http://127.0.0.1:3000"]'
  ```

- To connect Spotify, the backend must accept the way back: `SPOTIFY_REDIRECT_URIS` (set by its `.envrc`, empty
  otherwise) holds the app's address, which is also listed under "Redirect URIs" in your Spotify dashboard:

  ```
  SPOTIFY_REDIRECT_URIS='["http://127.0.0.1:3000/spotify/callback"]'
  ```

- Log out before switching between `pnpm qa` and `pnpm demo`: both open on the same address, so the browser keeps one
  session for the two.
- Its emails are in its own Mailpit, `http://127.0.0.1:8025`, unless its `.env` names a real relay.
- Its logs and containers: `make logs` and `make ps`, in the backend.
- The app is built for the commit in `api/BACKEND_SHA`: a backend branch that changed the API can break a screen.

## What to try today

| Do this | You should see |
|---|---|
| Open the app logged out | the login screen |
| Open `/nothing-here`, logged in or not | "This page does not exist"; its link leads to the home page, or to the login when logged out |
| On "Create an account", type an email, then follow "What happens to your data" | that an AI reads the history, said above the link; then "Your data", its four essentials without scrolling on a 390 x 844 phone (F12, device toolbar), the details folded, and a link back to "Create an account" |
| Follow that link back | the email still in its field |
| Open `/privacy` logged in | the same page with the four entries, Account marked, and a link back to the Account |
| Open `/privacy` on a wide window | the essentials as two by two cards |
| Log in with a wrong password | an error above the button, the email still there |
| Do the same at 1344 x 800, then at 900 x 1344 (F12, device toolbar) | the screen centred in the height, the error and the button right under the password |
| Log in, then reload the page | still logged in |
| Logged in, narrow the window to a phone (F12, device toolbar) | Discover, Rate, Profile and Account in a bar at the bottom, no Stats |
| Widen the window | the same four in a column on the left, the screen centred beside it |
| Logged in as `ada@example.com`, look at Discover | "Let's start with your listening", three steps, the first one marked as next; one under the other on a phone, three cards side by side on a wide window |
| As `ada@example.com`, before any import, open Rate or Profile, then "Import my history" | a screen that says what is missing; the button leads to "Import your history" |
| "How do I get it?" | four gestures to ask Spotify for the file, Discover still marked; "Open Spotify's page" opens it in a new tab: the real Spotify site, even with `pnpm qa`, nothing to ask for there |
| "I have my Spotify file", or "I got the file" under the four gestures | "Import your history", Discover still marked, and what MuseFlow keeps of the file |
| Choose `.e2e/museflow/e2e/assets/streaming-history.zip` | "sent", "you can close the app", then "Continue" leads to Discover; a few seconds later, "… tracks found", the history ticked and the profile next |
| On `/import`, choose a photo | "This file does not hold your listening", and "Choose another file" |
| Make a big file that is no ZIP (`head -c 50M /dev/urandom > /tmp/big.zip`), slow the upload down (F12, Network, throttling, a custom profile with an upload of 8000 kbit/s), choose it | the bar moves with its percentage; at the end of the sending, it is refused as not a readable ZIP |
| While it is sent, press "Rate" | "Stop sending the file?"; "Keep sending" stays, "Stop sending" leaves |
| While it is sent, reload the page | the browser asks before leaving |
| Go offline (F12, Network), then choose the history | "We cannot reach MuseFlow", "Try again", "Choose another file" |
| As `grace@example.com`, who has no history, `docker stop museflow-e2e-worker-batch-1`, then import the history and "Continue" | "Your history is being imported", "Waiting to start", a bar with no end |
| Still on it, `docker start museflow-e2e-worker-batch-1`, and press "Rate" at once | within seconds, a dot on Discover; open it: the tracks found, and the dot is gone |
| As `ada@example.com`, once the history is imported, "Build my profile" | "Build your profile": the name "My profile" filled in, what is used of the budget, and a button that says it takes a larger share of it |
| Empty the name, or type only `🎵`, then "Start the build" | "Give a name with a letter or a digit." under the field, nothing sent |
| "Start the build" | Discover: "Your profile is being built" (the fake AI is quick, it may already be over), then "Your profile is ready" with what the AI says of you, and a dot on Profile |
| Open Profile | the dot is gone; the name you gave, "Default", the number of tracks and today's date, then "The Night Harbour Keeper", its summary and "The Deep Diver"; what the history tells, the genres "Right now" and "Since the beginning" (no mood among them), and the eras with their months and moods |
| Read it on a phone, then on a wide window (F12, device toolbar) | the same content, on a wider column on the desktop |
| In the browser's settings, set French or Spanish first, then reload the profile (set English back after) | the genres and the moods in that language, unless a language was chosen at a registration on this browser; the AI's sentences stay in English |
| "Create my first playlist" on Discover, or "New playlist" at the bottom of the profile | "New playlist": a wish, three directions with "Widen" chosen, 10 tracks, and "uses your AI budget" on the button; Discover still marked |
| Type a wish, press a direction twice | no direction chosen, and "Without a direction, the playlist only follows your wish." |
| `docker stop museflow-e2e-worker-interactive-1`, then "Create the playlist" | "We are putting your playlist together", "Waiting to start", a bar with no end; the same after a reload |
| "Back to Discover" | the third step says "Waiting to start", with "Follow it", which leads back; no button to ask for another |
| `docker start museflow-e2e-worker-interactive-1`, and stay on the screen of the playlist | within seconds (the fake AI is quick), the title of the playlist, the number of its tracks and "Open the playlist"; a dot on Discover |
| "Open the playlist" | the title on a band of colour, "… tracks · … to rate", "Open in Spotify", and ten tracks marked "to rate"; Discover still marked. The covers stay plain squares: the stack's fake Spotify has no real image, and the app refuses its address (F12 says so) |
| "Why these tracks?" | the reason of the AI unfolds, then folds again |
| Reload, then narrow the window to a phone, and switch the device between light and dark | the same playlist; the band stays dark, its text readable |
| "Open in Spotify" | a new tab on `open.spotify.com`: the real site, which does not know this fictional playlist |
| Open `/playlists/00000000-0000-0000-0000-000000000000` | "This page does not exist" |
| Go to Discover | "Open “…”" in the third step, and "New playlist" |
| As `grace@example.com`, open `/playlists/new` | the button disabled, with "Your AI budget is used up" and the renewal day under it |
| Open `/playlists/new/abc` | "This page does not exist" |
| Open `/profile/build` again and send the same name | "You already have a profile of this name." above the button |
| As `grace@example.com`, once the history is imported, "Build my profile" | the button disabled, with "Your AI budget is used up" and the renewal day under it |
| As `grace@example.com`, import a ZIP with a broken history (`cd /tmp && echo broken > Streaming_History_Audio_0.json && python3 -m zipfile -c broken.zip Streaming_History_Audio_0.json`) | on Discover, "Your history was not imported", why, and "Start again" |
| Open each entry, then reload | the same screen, its entry marked |
| Logged in, open `/rate/nothing-here` | "This page does not exist", without the entries |
| On a screen just opened, Shift+Tab back from its title into the entries, then Enter | a visible outline on each one, and the screen changes |
| Logged in, look at the top right on a phone, under the entries on a wide window | "AI 0%" in the pill, "AI budget: 0%" and the renewal day in the card; each opens "Your AI budget" |
| On "Your AI budget" | a gauge for each capped period with when it starts again, in your time zone; Account marked, and a link back to it |
| Log in as `grace@example.com` (same password), then open the budget | 100%, "Your budget is used up." |
| Log in as `joan@example.com` (same password) | "Connect Spotify", without the entries; `/rate` and `/account` lead back to it, `/privacy` opens |
| On "Connect Spotify", "Continue to Spotify" | the stack's fake Spotify agrees at once: Discover. `joan` stays connected until `pnpm qa:down` |
| Logged in as `ada@example.com`, open `/connect`, then "Continue to Spotify" | connected again: Discover |
| Open `/spotify/callback?error=access_denied`, logged in | "The connection did not go through", and "Try again", which leads back to Discover |
| Logged in as `ada@example.com`, open `/spotify/callback` alone, as a reload on the way back does | Discover |
| Open `/account` logged out, then log in | the account, not the home page |
| Log out from the account, then log in | the home page, not the account |
| Register an address, open the link of its email, choose a password | logged in at once, on "Connect Spotify" |
| Open that link a second time | an error that says what to do |
| Register an address, then "Change the address" | the address still in its field |
| Reload "Check your mailbox" | the same screen, on `/register/sent`, with your address |
| Go through the login with the Tab key alone | a visible outline on each field and each button |
| Go from one screen to another | the title of the tab follows |
| Change the language on the registration screen | every text changes, and the email comes in that language |
| Open two tabs, log out in one | the other one goes back to the login |
| Cut the network (F12, Network, "Offline"), then restore it | a banner at the top says you are offline, then goes |
| With `pnpm build && pnpm preview` (stop `pnpm qa` first): reload the login, cut the network, then "Create an account" | the app stays, and says the screen did not load; "Try again" opens it once the network is back |
| On the login, run in the console (F12): `Storage.prototype.getItem = () => { throw new Error("refused") }`, then "Create an account" | "This screen stopped working"; "Try again" opens the registration |
| Slow the network down (F12, Network), then log in | the button says "One moment…" and cannot be pressed again |
| Logged in with two tabs on `/account`, change the value of `museflow.refreshToken` (F12, Application), then reload one | both say the session has ended, and a login leads back to `/account` |

The history to import is the fictional one of the backend, `.e2e/museflow/e2e/assets/streaming-history.zip`. Once
imported, an account keeps it: `pnpm qa:down` brings the first day back.
