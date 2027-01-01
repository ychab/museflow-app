import { createFileRoute, Outlet } from "@tanstack/react-router";

import { BudgetCard } from "../features/budget/BudgetCard.tsx";
import { BudgetPill } from "../features/budget/BudgetPill.tsx";
import { readSession } from "../features/auth/guards.ts";
import { JobsWatcher } from "../features/jobs/JobsWatcher.tsx";
import { AppFrame } from "../ui/AppFrame.tsx";

// Open to all, logged in or not. Logged in, the screen is below the Account and keeps the entries, even when it cannot
// load: hence a frame of its own, apart from the screen.
export const Route = createFileRoute("/privacy")({
  beforeLoad: readSession,
  component: function Privacy() {
    return Route.useRouteContext().isLoggedIn ? (
      // A badge not yet seen is forgotten on the way to this page: a risk accepted.
      <JobsWatcher>
        {(newOn) => (
          <AppFrame budgetPill={<BudgetPill />} budgetCard={<BudgetCard />} newOn={newOn}>
            <Outlet />
          </AppFrame>
        )}
      </JobsWatcher>
    ) : (
      <Outlet />
    );
  },
});
