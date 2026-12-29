import { createRouter, type RouterHistory } from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen.ts";
import { ScreenError } from "./ui/ScreenError.tsx";

export function createAppRouter(history?: RouterHistory) {
  return createRouter({ routeTree, defaultErrorComponent: ScreenError, ...(history && { history }) });
}

// Teaches the compiler the app's URLs: a link to a screen that does not exist fails the type check.
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
