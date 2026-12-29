import { createFileRoute } from "@tanstack/react-router";

import { ConfirmScreen } from "../features/auth/ConfirmScreen.tsx";
import { requireLink } from "../features/auth/guards.ts";

export const Route = createFileRoute("/register/confirm")({
  beforeLoad: requireLink,
  component: ConfirmScreen,
  // Downloaded with the app: the link's secret is in memory only, and "Try again" after a failed download would lose it.
  codeSplitGroupings: [],
});
