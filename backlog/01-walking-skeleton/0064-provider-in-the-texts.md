---
id: "0064"
title: "The provider in the texts"
epic: 01-walking-skeleton
status: todo
owner_only: false
depends_on: ["0046"]
decisions: []
---

## Context
The owner, trying wave 1: the empty screens of Rate and Profile name Spotify, while the app may support other music providers.
The rule is in `AGENTS.md`, Language. Wireframes: [`V1-NoterVide`](wireframes/V1-NoterVide.dc.html),
[`V1-ProfilVide`](wireframes/V1-ProfilVide.dc.html), already corrected.

## Plan
1. In the three languages, the empty Rate and Profile screens say "listening history" ("historique d'écoute" in French), not
   "Spotify history".

## Done when
- No text of `src/i18n/locales/` names Spotify where the user has nothing to do there.
- The tests of the two screens read the new texts.
