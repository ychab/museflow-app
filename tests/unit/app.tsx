import { createMemoryHistory } from "@tanstack/react-router";
import { render } from "@testing-library/react";

import { App } from "../../src/App.tsx";
import { createQueryClient } from "../../src/queryClient.ts";
import { createAppRouter } from "../../src/router.ts";

/** Opens the app at an address, as a browser would. Gives its router, to read where it is. */
export function openApp(address: string, queryClient = createQueryClient()) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [address] }));
  render(<App router={router} queryClient={queryClient} />);
  return router;
}
