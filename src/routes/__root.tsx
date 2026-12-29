import { createRootRoute, Outlet } from "@tanstack/react-router";

import { SessionWatcher } from "../features/auth/SessionWatcher.tsx";
import { OfflineBanner } from "../ui/OfflineBanner.tsx";

export const Route = createRootRoute({
  component: () => (
    // The banner takes its height from the screen's: nothing is pushed below the fold.
    <div className="flex min-h-dvh flex-col">
      <SessionWatcher />
      <OfflineBanner />
      <Outlet />
    </div>
  ),
});
