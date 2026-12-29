// When the code of a screen cannot be downloaded, the router reloads the page, once: that brings the new files after a new
// version of the app, but offline the browser's error page would replace the app. The router knows such a failure by its
// message: changed offline, it is an ordinary error, shown in the app, and the router downloads again at the next visit.
// A host out of reach with a network is still reloaded, a risk accepted: to ask it first, the security policy would have
// to let the app call its own origin. Only a built app has this event: the dev server still reloads.
const failures = new WeakSet<Error>();

addEventListener("vite:preloadError", ({ payload }) => {
  failures.add(payload);
  if (!navigator.onLine) payload.message = `Offline. ${payload.message}`;
});

/** Whether this error is a file of the app that did not download. */
export function isDownloadFailure(error: unknown): boolean {
  return error instanceof Error && failures.has(error);
}
