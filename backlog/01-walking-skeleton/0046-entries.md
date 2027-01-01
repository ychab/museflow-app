---
id: "0046"
title: "The four entries and the frame of the screens"
epic: 01-walking-skeleton
status: in_progress
owner_only: false
depends_on: ["0027"]
decisions: []
---

## Context
Behind the login, the app is an empty shell with a link to the Account. ADR 0015 gives it its entries: a bar at the bottom on the
phone, a left column on the desktop. Discover, Rate, Profile and Account for now: Stats comes with its screen (the owner,
2027-01-01).

Wireframes: [`V1-AccueilDepart`](wireframes/V1-AccueilDepart.dc.html) for the bar, without its Stats entry;
[`V1-DepartBureau`](wireframes/V1-DepartBureau.dc.html) for the column; [`V1-NoterVide`](wireframes/V1-NoterVide.dc.html),
[`V1-ProfilVide`](wireframes/V1-ProfilVide.dc.html) for the empty screens.

## Plan
1. The frame of every logged-in screen: the bar or the column, the current entry marked, the back link of a screen below an entry.
   On the desktop, a form keeps the phone's column, centred beside the menu.
2. `/rate` and `/profile` with their empty screens, whose button leads to the one next step. Until the import exists (0050), it
   leads to Discover.
3. The Account moves into the frame and loses its link back to Discover.
4. The screens of a logged-out user, and the address the app does not know, stay without the entries.

## Done when
- An e2e test goes through the four entries at the phone's size and at the desktop's, with the keyboard too, and the current one is
  announced.
- A reload on each entry keeps the screen.
- No Stats entry shows.
