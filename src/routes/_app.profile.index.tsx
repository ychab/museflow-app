import { createFileRoute } from "@tanstack/react-router";

import { Renewal } from "../features/budget/Renewal.tsx";
import { ProfileScreen } from "../features/profile/ProfileScreen.tsx";
import { StoppedBuildAction } from "../features/profile/StoppedBuildAction.tsx";

export const Route = createFileRoute("/_app/profile/")({
  component: () => (
    <Renewal>
      {(renewsAt, isBudgetLeft) => (
        <ProfileScreen
          stoppedAction={(build) => <StoppedBuildAction {...build} renewsAt={renewsAt} isBudgetLeft={isBudgetLeft} />}
        />
      )}
    </Renewal>
  ),
});
