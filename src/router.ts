import { createRouter, type RouterHistory } from "@tanstack/react-router";

import { markDownloadFailure } from "./lib/downloadFailure.ts";
import { routeTree } from "./routeTree.gen.ts";
import { NotFoundScreen } from "./ui/NotFoundScreen.tsx";
import { ScreenError } from "./ui/ScreenError.tsx";

// The code of a screen that cannot be downloaded: the app stays, and the screen says so. Only a built app has this event:
// the dev server still reloads.
addEventListener("vite:preloadError", ({ payload }) => markDownloadFailure(payload));

export function createAppRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    defaultErrorComponent: ScreenError,
    defaultNotFoundComponent: NotFoundScreen,
    // An unknown address takes the whole screen: under an entry's address, it would otherwise show inside its frame.
    notFoundMode: "root",
    ...(history && { history }),
  });
}

// Teaches the compiler the app's URLs: a link to a screen that does not exist fails the type check.
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
