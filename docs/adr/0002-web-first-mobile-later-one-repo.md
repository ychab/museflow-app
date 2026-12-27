---
title: "0002. Web first, mobile later, in one repository"
---

- **Status:** Accepted
- **Date:** 2026-12-03
- **Decided by:** owner

## Context
MuseFlow needs a user interface for its first users, the owner's family, and as a public showcase. A mobile app is
wanted later; the backend already accepts a `museflow://` OAuth redirect for it. The owner does not know frontend
technologies and does not plan to learn one: the code is written by agents.

## Decision
- One web application, designed **mobile-first** (small screens first, then wider layouts).
- The mobile apps (iOS, Android) come later **from the same code base**, wrapped as native apps, in this repository.
- The repository is `museflow-app`: the client of MuseFlow, whatever the platform.

## Alternatives
- **A cross-platform native framework from day one** (React Native / Expo): real native apps, but heavier tooling,
  more fragile mobile end-to-end tests and a weaker web result; the loop would run slower on the platform that ships
  first.
- **Web only, mobile as a separate project**: no wrapping constraint on the web, but two code bases to build and test
  for the same journeys.
- **Names:** `museflow-front` and `museflow-web` describe the web only; `museflow-client` is accurate but technical.

## Consequences
- The stack must be wrappable as a native app (the agent's stack ADR checks it).
- Every screen is usable on a phone; the e2e tests run a mobile viewport.
- Native-only features (push notifications, background tasks) wait for the mobile epic.
