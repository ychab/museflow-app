/** What the provider sends the browser back with: its secrets, or nothing to send when the access was not given. */
export type Callback = { code: string; state: string } | "refused";

// In memory only, for the time of the page: never stored, logged nor shown. It outlasts a login: should another user log
// in, the API refuses it, as the state is bound to the user who started the connection.
let callback: Callback | null = null;

export function keepCallback(query: string) {
  const params = new URLSearchParams(query);
  const code = params.get("code");
  const state = params.get("state");
  callback = code && state ? { code, state } : "refused";
}

export function hasCallback() {
  return callback !== null;
}

/** Gives it once: a code and a state are used only once. */
export function takeCallback() {
  const taken = callback;
  callback = null;
  return taken;
}
