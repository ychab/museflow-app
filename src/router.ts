import { createRouter, type RouterHistory } from "@tanstack/react-router";

import { routeTree } from "./routeTree.gen.ts";

export function createAppRouter(history?: RouterHistory) {
  return createRouter({ routeTree, ...(history && { history }) });
}

// Teaches the compiler the app's URLs: a link to a screen that does not exist fails the type check.
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
  /** Kept with the history entry: it survives a reload, and never shows in the address. */
  interface HistoryState {
    email?: string | undefined;
  }
}
