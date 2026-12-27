/**
 * The address the link was sent to, which "Check your mailbox" names: kept for this tab, so that it survives a reload
 * without showing in the URL. Forgotten as soon as a session opens or ends (SessionWatcher.tsx).
 *
 * Accepted risk: a registration never finished in this tab leaves it there until the tab is closed.
 */
const KEY = "museflow.sentAddress";

export function keepSentAddress(email: string) {
  sessionStorage.setItem(KEY, email);
}

export function readSentAddress(): string | null {
  return sessionStorage.getItem(KEY);
}

export function forgetSentAddress() {
  sessionStorage.removeItem(KEY);
}
