// The secret of the email's link (ADR 0007): in memory only, for the time of the page. Never stored nor logged.
let linkToken: string | null = null;

/** Keeps the secret found in the address, if any. Says whether there was one, to remove from the address. */
export function takeLinkToken(hash: string): boolean {
  const found = new URLSearchParams(hash).get("token");
  if (found) linkToken = found;
  return Boolean(found);
}

export function readLinkToken(): string | null {
  return linkToken;
}

export function forgetLinkToken() {
  linkToken = null;
}
