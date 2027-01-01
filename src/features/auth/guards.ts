import { redirect } from "@tanstack/react-router";

import { internalPath } from "../../lib/internalPath.ts";
import { readLinkToken, takeLinkToken } from "./data/linkToken.ts";
import { readSentAddress } from "./data/sentAddress.ts";
import { sessionState } from "./data/session.ts";

// Called before a screen opens, and again each time a session opens or ends (SessionWatcher.tsx). They are a courtesy to
// the user: what protects the data is the API.

/** A screen of a logged-in user: anyone else logs in first, then lands on it. */
export function requireSession({ location }: { location: { href: string } }) {
  const state = sessionState();
  if (state === "open") return;

  // After a logout, the next user of the device starts from the beginning.
  const back = state === "closed" || location.href === "/" ? {} : { redirect: location.href };
  // oxlint-disable-next-line typescript/only-throw-error -- how TanStack Router redirects
  throw redirect({ to: "/login", replace: true, search: { ...back, ...(state === "ended" && { ended: true }) } });
}

/** A screen open logged in or not, which shows each one their way back: asked again when a session opens or ends. */
export function readSession() {
  return { isLoggedIn: sessionState() === "open" };
}

/** A screen to log in or register: a logged-in user has nothing to do there. */
export function requireNoSession({ search }: { search: { redirect?: unknown } }) {
  // Checked here: a route that does not validate its parameters hands them over as the URL gave them.
  // oxlint-disable-next-line typescript/only-throw-error -- how TanStack Router redirects
  if (sessionState() === "open") throw redirect({ href: internalPath(search.redirect) ?? "/", replace: true });
}

/** "Check your mailbox" names the address the link went to: opened without it, the registration starts again. */
export function requireAddress() {
  // oxlint-disable-next-line typescript/only-throw-error -- how TanStack Router redirects
  if (readSentAddress() === null) throw redirect({ to: "/register", replace: true });
}

/** The page of the email's link: its secret leaves the address, and the history, before anything shows. */
export function requireLink({ location }: { location: { hash: string } }) {
  // oxlint-disable-next-line typescript/only-throw-error -- how TanStack Router redirects
  if (takeLinkToken(location.hash)) throw redirect({ to: "/register/confirm", replace: true });
  // Used, or reloaded: a logged-in user goes on, another reads that the link must be opened again.
  if (readLinkToken() === null) requireNoSession({ search: {} });
}
