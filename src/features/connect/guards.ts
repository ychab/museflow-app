import { redirect } from "@tanstack/react-router";

import { hasCallback, keepCallback } from "./data/callback.ts";

/**
 * The secrets the provider sent back leave the address, and the history, before anything else: a login asked next must
 * not carry them in its own address.
 */
export function takeSecrets({ location }: { location: { searchStr: string } }) {
  if (!location.searchStr) return;

  keepCallback(location.searchStr);
  // oxlint-disable-next-line typescript/only-throw-error -- how TanStack Router redirects
  throw redirect({ to: "/spotify/callback", replace: true });
}

/** Nothing to send, as after a reload: Discover, which leads to the connection if it is still to do. */
export function requireCallback() {
  // oxlint-disable-next-line typescript/only-throw-error -- how TanStack Router redirects
  if (!hasCallback()) throw redirect({ to: "/", replace: true });
}
