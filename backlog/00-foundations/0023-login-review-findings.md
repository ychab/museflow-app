---
id: "0023"
title: "What the reviewers found in the login"
epic: 00-foundations
status: todo
owner_only: false
depends_on: ["0009", "0013"]
decisions: []
---

## Context
The first run of the reviewers (ticket 0013) on the login. Every later feature imitates it, so its flaws would spread.

## Plan
The user
1. The address typed is kept when the user goes back to correct it.
2. A focus outline that shows on the main button, where it has the colour of the background.
3. A refused field the form does not show: the error block, instead of nothing.
4. The error of a field is announced, and a button that waits says so.
5. The focus goes to the title of the new screen, and each screen has its page title.
6. A long address wraps at 320 px.
7. "Check your email" has its own URL, and survives a reload.
8. A disabled account: say what to do. Which contact is the owner's to give.

The session
9. The password and the secret of the link leave the memory of the mutations at once.
10. A logout does not wait for an API that never answers.
11. A session the API ended says why in every tab, not only in the one that met it.
12. The confirmation page never shows "open the link again" after a success.

The tests
13. The logout is heard by the API; a form refused by the browser calls nothing; the refresh before the expiry; the secret
    absent from the history; no order between the tests of the registration.

## Done when
- Each point is fixed with a test that fails without it, or answered here with the reason why not.
