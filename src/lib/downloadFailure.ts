const NAME = "DownloadFailure";

/**
 * Makes a file of the app that did not download an ordinary error. The router knows such a failure by the start of its
 * message, and would reload the page by itself: without a network or a host, the browser's error page would replace the
 * app. Changed, it shows in the app, and the router downloads again at the next visit.
 */
export function markDownloadFailure(error: Error) {
  error.name = NAME;
  error.message = `${NAME}: ${error.message}`;
}

export function isDownloadFailure(error: unknown): boolean {
  return error instanceof Error && error.name === NAME;
}
