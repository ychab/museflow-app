import { createFileRoute, Outlet } from "@tanstack/react-router";

import { BudgetCard } from "../features/budget/BudgetCard.tsx";
import { BudgetPill } from "../features/budget/BudgetPill.tsx";
import { requireSession } from "../features/auth/guards.ts";
import { RequireConnection } from "../features/connect/RequireConnection.tsx";
import { JobsWatcher } from "../features/jobs/JobsWatcher.tsx";
import { AppFrame } from "../ui/AppFrame.tsx";

// The frame of every screen behind the login: a route added under it is guarded, and keeps the entries, even when it
// cannot load. Each one needs Spotify, which `/privacy`, outside, does not.
export const Route = createFileRoute("/_app")({
  beforeLoad: requireSession,
  component: () => (
    <JobsWatcher>
      {(newOn) => (
        <AppFrame budgetPill={<BudgetPill />} budgetCard={<BudgetCard />} newOn={newOn}>
          <RequireConnection>
            <Outlet />
          </RequireConnection>
        </AppFrame>
      )}
    </JobsWatcher>
  ),
});
