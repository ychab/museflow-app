---
title: "The playlist"
---

A discovery playlist holds tracks of artists the user does not know. They ask for it with three choices, none compulsory: a
wish in their own words, a direction (genres close to theirs, their early taste, or between then and now) and a number of
tracks, 1 to 30, ten at first. Without a wish, the first direction is chosen, as the API does. With a wish alone, there is
none: the playlist follows the words, and a second press on a direction takes it back. The button says that it uses the AI
budget. The playlist is drawn from the default profile.

## While it is made

The screen of the job says the step in words, with a bar with no end: the AI may try again, so a step can go back. The
user may leave. Discover shows the same playlist, the screen survives a reload, and once ready both lead to it.

## When it does not work

A refusal is said above the button, and what was typed stays: no profile ready, a playlist already being made, a budget
used up (said by the button, with the renewal day). A job that fails says why, on its screen and on Discover: nothing new
found, for instance. "Start again" opens the form with the same choices filled in, and when the API names a date from
which it may work, the date shows instead. When what is missing is a profile or the Spotify connection, the button leads
there instead. A Spotify found disconnected as the playlist is asked for leaves the form as it is, with the way to
connect it.

A dot marks Discover when the playlist ends while the user is on any other screen, that of the job included, until
Discover is opened.

## Once it is made

`/playlists/:id` shows what the user got: the cover, the title, how many tracks are left to rate, the tracks with their
score or "to rate", and why the AI chose them, folded under "Why these tracks?". "Open in Spotify" leads to the playlist
in a new tab. The scores are only shown: rating and listening from this screen come later.

The list never waits for the covers, which are read apart: a plain square stands for each until its image comes, and stays
when none does. A cover the API had no time to read is asked for again, a few times. Spotify's rules forbid covering, cropping, blurring or animating them. The band behind the title takes the
colour of the main genre of the playlist, or a neutral one, and is dark in both themes.

Someone else's playlist, or an address without a valid identifier (a UUID), says that the page does not exist. A playlist
with no track says so, and offers a new one. Discover only tells of the latest
playlist asked for.
