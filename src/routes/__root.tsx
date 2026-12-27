import { createRootRoute, Outlet } from "@tanstack/react-router";

import { SessionWatcher } from "../features/auth/SessionWatcher.tsx";

export const Route = createRootRoute({
  component: () => (
    <>
      <SessionWatcher />
      <Outlet />
    </>
  ),
});
