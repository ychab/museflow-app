import { createMemoryHistory } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import { StrictMode } from "react";

import { App } from "../../src/App.tsx";
import { createQueryClient } from "../../src/queryClient.ts";
import { createAppRouter } from "../../src/router.ts";

/**
 * Opens the app at an address, as a browser would. Gives its router, to read where it is. `isStrict`: React mounts each
 * screen twice, as it does under `pnpm dev`.
 */
export function openApp(address: string, queryClient = createQueryClient(), { isStrict = false } = {}) {
  const router = createAppRouter(createMemoryHistory({ initialEntries: [address] }));
  const app = <App router={router} queryClient={queryClient} />;
  render(isStrict ? <StrictMode>{app}</StrictMode> : app);
  return router;
}
