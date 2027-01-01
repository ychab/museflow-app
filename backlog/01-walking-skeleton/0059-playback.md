---
id: "0059"
title: "Listen from the app"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0058"]
decisions: []
---

## Context
To rate a track one does not know, one listens to it. `POST /playback/play` starts it on the user's Spotify, `POST /playback/pause`
stops it. Play and pause only: the bar to move in the track comes later (the owner, 2027-01-01).

Wireframes: [`V1-NoterBureau`](wireframes/V1-NoterBureau.dc.html), [`V1-PlaylistBureau`](wireframes/V1-PlaylistBureau.dc.html),
[`V1-SansAppareil`](wireframes/V1-SansAppareil.dc.html); `V1-NoterPrecis` and `V1-PremierePlaylist` on the phone, without their bar.

## Plan
1. Play and pause on `/rate` and on a track of the playlist. On `/rate`, once the user started one, the next tracks start by
   themselves.
2. To resume, the app sends the position again. It keeps that position with its own clock: nothing tells what Spotify really plays.
3. No active device: the block that says to start any track in Spotify, then to come back; opening Spotify is not enough.
4. No Premium, or a playback refused: the link that opens the track in Spotify.
5. Spotify revoked: the block that leads to `/connect`.
6. Leaving the screen does not stop the music. Rating never depends on it.

## Done when
- An e2e test plays and pauses a track on both screens, with the stack's fake Spotify.
- Unit tests: each block of steps 3 to 5, and a score given while the playback fails.
- The button says what it will do ("Play", "Pause") to a screen reader.
