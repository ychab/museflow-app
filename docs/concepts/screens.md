# A screen is a function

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
export function RegisterScreen() {
  const [sentTo, setSentTo] = useState<string | null>(null);     // the state, and the function that changes it

  if (sentTo !== null) return <MailboxScreen email={sentTo} />;  // the email left: another screen
  return <Form onSubmit={... setSentTo(email) ...} />;           // otherwise, the form
}
```

Nothing says "hide the form, show the mailbox". `setSentTo` changes the state, React calls the function again, and it
returns something else.

## Hooks

A function whose name starts with `use` is a **hook**: it plugs the component into something that lives longer than one
call. `useState` keeps a value; `useTranslation` gives the texts and runs the component again when the language changes. A
hook is called at the top of the component, never in an `if`: React tells them apart by their order.

## Data from the API

TanStack Query brings two hooks, which the app wraps in each feature's `data/`:

| Hook | For | In your world |
|---|---|---|
| `useQuery` | reading: it fetches, keeps the answer under a key, gives it to every screen that asks | a repository behind a Redis cache |
| `useMutation` | acting: a login, a creation | a use case, plus "is it running?" and "did it fail?" |

`useMutation` gives `isPending` and `error`. The button greys out and the error block shows because the component reads
them, with no other code.
