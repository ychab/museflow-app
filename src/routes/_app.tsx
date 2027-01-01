import { createFileRoute, Outlet } from "@tanstack/react-router";

import { BudgetCard } from "../features/budget/BudgetCard.tsx";
import { BudgetPill } from "../features/budget/BudgetPill.tsx";
import { requireSession } from "../features/auth/guards.ts";
import { AppFrame } from "../ui/AppFrame.tsx";

// The frame of every screen behind the login: a route added under it is guarded, and keeps the entries, even when it
// cannot load.
export const Route = createFileRoute("/_app")({
  beforeLoad: requireSession,
  component: () => (
    <AppFrame budgetPill={<BudgetPill />} budgetCard={<BudgetCard />}>
      <Outlet />
    </AppFrame>
  ),
});
