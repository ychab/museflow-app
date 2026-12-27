---
title: "Accessibility and screen readers"
---

A screen reader turns the page into speech or braille, for someone who does not see it. It does not read the pixels: the
browser builds a second tree from the HTML, the **accessibility tree**, where each element has a role (button, heading,
field), a name (its text, its label) and a state (disabled, refused). The reader walks that tree.

```mermaid
flowchart LR
  html["The HTML of the page"] --> pixels["Pixels"] --> eyes["Eyes"]
  html --> tree["Accessibility tree"] --> reader["Screen reader"] --> speech["Speech or braille"]
```

The backend analogy: the screen is one representation of a resource, this tree is another, for another client. As with an
API, nobody notices it is wrong by looking at the other one. The analogy stops there: nothing generates the tree from a
schema, it is only as good as the HTML.

Its user does not read from top to bottom. They jump from heading to heading, from field to field, and hear what changes
only if the page announces it. They are always somewhere on the page: the **focus** is the control the keyboard acts on,
which `Tab` moves.

## What the tools check

| Check | Reads | Finds |
|---|---|---|
| `jsx-a11y`, in `pnpm check` | the code | an image without a text, a click handler on a `div` |
| [axe](https://github.com/dequelabs/axe-core), in `pnpm test:e2e` | the page as the browser shows it, light and dark | a contrast too low, a button without a name, headings out of order |
| one rule of ours, with axe | the same | a field named by its placeholder alone, which leaves at the first letter typed |

The e2e check runs on every screen a test uses, with no line in the test: before each action and each assertion on an
element (`tests/e2e/accessibility.ts`).

## What they cannot see

- Whether a name makes sense: a button called "Button" passes.
- Whether a change is announced, and when.
- Where the focus goes after an action, and whether the order of the keyboard is logical.
- A screen no journey goes through, and a state no test looks at.
- A screen a test reaches by an assertion and leaves at once by another address, if it was still loading when checked.
- What axe leaves to a human, such as a text of the very colour of its background.

A green check means "no known mistake", not "usable". Only a trial with a screen reader tells that.

## Try it yourself

On Ubuntu, the screen reader is **Orca**. About ten minutes, with headphones.

| Keys | Action |
|---|---|
| `Super`+`Alt`+`S` | start and stop Orca |
| `Tab`, `Shift`+`Tab` | the next and previous control |
| `H`, `Shift`+`H` | the next and previous heading |
| `F`, `Shift`+`F` | the next and previous form field |
| `Alt`+`Shift`+`H` | the list of the headings |
| `Insert`+`A` (`CapsLock`+`A` on a laptop layout) | switch between typing in a field (focus mode) and jumping with the letters above (browse mode) |

The app speaks the language of the browser: in a French Firefox, "Account" is "Compte" and "One moment…" is
"Un instant…".

1. `pnpm qa`, then open `http://127.0.0.1:3000` in Firefox and start Orca.
2. Without the mouse, and if you can with your eyes closed: log in as `ada@example.com`, password `fictional-password`.
   Each field should say its name, and the button its verb.
3. Jump to the headings with `H`: each screen should say where you are.
4. Open the Account, then log out. After each change of screen, note what Orca says, if anything.
5. Type a wrong password: the refusal should be heard without looking for it.
6. **A button that waits.** In another terminal, `docker pause museflow-e2e-app-1`, so the API stops answering. Log in,
   and listen: is "One moment…" said? Where does `Tab` go from there? Then `docker unpause museflow-e2e-app-1`.
7. Stop Orca, then `pnpm qa:down`.

What is not heard, or heard wrong, is a ticket. Step 6 settles a doubt on `ui/PendingButton`: its text changes inside a
button that is disabled at the same moment, which may not be announced, and may drop the focus.
