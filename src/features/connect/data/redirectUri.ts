/** Where the provider sends the browser back: the same for the two calls of a connection, or the provider refuses. */
export function redirectUri() {
  return `${location.origin}/spotify/callback`;
}
