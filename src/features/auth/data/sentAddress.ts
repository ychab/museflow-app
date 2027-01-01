/**
 * The address the link was sent to, which "Check your mailbox" names: kept for this tab, so that it survives a reload
 * without showing in the URL. Forgotten as soon as a session opens or ends (SessionWatcher.tsx).
 *
 * The address being typed at the registration is kept the same way: reading "Your data" and coming back must not lose it.
 * It has its own key: "Check your mailbox" must not open for an email never sent.
 *
 * Accepted risk: a registration never finished in this tab leaves them there until the tab is closed.
 */
const KEY = "museflow.sentAddress";
const TYPED_KEY = "museflow.typedAddress";

export function keepSentAddress(email: string) {
  sessionStorage.setItem(KEY, email);
  sessionStorage.removeItem(TYPED_KEY);
}

export function keepTypedAddress(email: string) {
  sessionStorage.setItem(TYPED_KEY, email);
}

/** What the registration's field starts with: the last address typed, else the one already sent. */
export function readTypedAddress(): string | null {
  return sessionStorage.getItem(TYPED_KEY) ?? readSentAddress();
}

export function readSentAddress(): string | null {
  return sessionStorage.getItem(KEY);
}

export function forgetSentAddress() {
  sessionStorage.removeItem(KEY);
  sessionStorage.removeItem(TYPED_KEY);
}
