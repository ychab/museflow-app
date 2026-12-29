import { createRouter, type RouterHistory } from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen.ts";
import { ScreenError } from "./ui/ScreenError.tsx";

// When the code of a screen cannot be downloaded, the router reloads the page: offline, the browser's error page would
// replace the app. Vite's event, once prevented, turns the failure into an ordinary error, which the router shows instead.
// Only a built app has this event: the dev server still reloads.
addEventListener("vite:preloadError", (event) => event.preventDefault());

export function createAppRouter(history?: RouterHistory) {
  return createRouter({ routeTree, defaultErrorComponent: ScreenError, ...(history && { history }) });
}

// Teaches the compiler the app's URLs: a link to a screen that does not exist fails the type check.
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
