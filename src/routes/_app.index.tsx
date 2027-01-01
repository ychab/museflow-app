import { createFileRoute } from "@tanstack/react-router";

import { Renewal } from "../features/budget/Renewal.tsx";
import { DiscoverScreen } from "../features/discover/DiscoverScreen.tsx";
import { StoppedBuildAction } from "../features/profile/StoppedBuildAction.tsx";

export const Route = createFileRoute("/_app/")({
  component: () => (
    <Renewal>
      {(renewsAt, isBudgetLeft) => (
        <DiscoverScreen
          stoppedAction={(build) => <StoppedBuildAction {...build} renewsAt={renewsAt} isBudgetLeft={isBudgetLeft} />}
        />
      )}
    </Renewal>
  ),
});
