/**
 * Gives an address of the app from an untrusted one, or undefined if it leads anywhere else: a link to our login must not
 * send the user to another site once logged in.
 */
export function internalPath(value: unknown): string | undefined {
  if (typeof value !== "string" || !URL.canParse(value, location.origin)) return undefined;

  const { origin, pathname, search, hash } = new URL(value, location.origin);
  // `//host` is an address of its own for a browser.
  return origin === location.origin && !pathname.startsWith("//") ? pathname + search + hash : undefined;
}
