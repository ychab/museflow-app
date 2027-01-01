---
title: "A screen is a function"
---

**In one sentence:** a component is a function that takes data and returns what to show, and React calls it again each time
that data changes.

## The world you know, and this one

| | A Jinja template | A React component |
|---|---|---|
| What it is | a file with holes | a function that returns the page's elements |
| When it runs | once per request | each time its data changes, many times per screen |
| Who changes the page after that | nobody: a new request | React, which touches only what differs |
| Where a value lives between two runs | the session, the database | a **state**, which React keeps for the component |

The consequence that surprises: **the code never changes the page.** It changes a state, and the page follows.

```tsx
export function Form(...) {
  const [invalid, setInvalid] = useState<string[]>([]);       // the state, and the function that changes it

  function submit(...) {
    setInvalid(...);                                           // the names of the fields to correct
  }

  return <form onSubmit={submit}>{children(invalid)}</form>;   // each field shows its error if it is named
}
```

Nothing says "show the error under the field". `setInvalid` changes the state, React calls the function again, and it
returns something else.

## Hooks

A function whose name starts with `use` is a **hook**: it plugs the component into something that lives longer than one
call. `useState` keeps a value; `useTranslation` gives the texts and runs the component again when the language changes. A
hook is called at the top of the component, never in an `if`: React tells them apart by their order.

`useEffect` runs code after the page has changed, to act on what React does not hold: the title of the tab, the focus, the
events of another tab. `useRef` gives it the element of the page.

`useSyncExternalStore` reads a value the browser owns, such as "is there a network?" for the offline banner. It runs the
component again when the browser's `online` or `offline` event says the value changed, so the app keeps no copy of its own.

## The frame around the screens

The menu is not written in each screen. The route `routes/_app.tsx` is the parent of every screen behind the login: it is
to them what a base template is to a Jinja page, and its `<Outlet />` is the `{% block content %}` where the child shows.
When the address changes from one child to another, only the inside changes. Its guard runs before any child, as a
`Depends` set on a whole FastAPI router. The `_` of `_app` keeps it out of the address.

The route also hands the frame what it shows of the AI budget, as `ui/` and the other features know nothing of it. The pill
of a phone sits on the row of a screen's title, or of its back link, far below the frame: it goes down through a React *context*, a value set
high in the tree that any component below reads without each one passing it on, as a `ContextVar` does for a request.

## What a new page used to do

With a classic site, each page the server sends starts afresh: the browser takes its title, and a screen reader reads it from
the top. Here no page is loaded, only a function called again: the button just pressed disappears, and with it the place where
the keyboard was. `ui/Heading` does the browser's work: it names the tab and takes the focus. That is why each screen starts
with it.

## Data from the API

TanStack Query brings two hooks, which the app wraps in each feature's `data/`:

| Hook | For | In your world |
|---|---|---|
| `useQuery` | reading: it fetches, keeps the answer under a key, gives it to every screen that asks | a repository behind a Redis cache |
| `useMutation` | acting: a login, a creation | a use case, plus "is it running?" and "did it fail?" |

`useMutation` gives `isPending` and `error`. The button greys out and says it waits, and the error block shows because the component reads
them, with no other code.
