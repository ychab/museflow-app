import { createFileRoute } from "@tanstack/react-router";

import { Renewal } from "../features/budget/Renewal.tsx";
import { DiscoverScreen } from "../features/discover/DiscoverScreen.tsx";
import { FailedPlaylist } from "../features/playlist/FailedPlaylist.tsx";
import { StoppedBuildAction } from "../features/profile/StoppedBuildAction.tsx";

export const Route = createFileRoute("/_app/")({
  component: () => (
    <Renewal>
      {(renewsAt, isBudgetLeft) => (
        <DiscoverScreen
          failedPlaylist={(job) => <FailedPlaylist jobId={job.id} error={job.error} isTitled />}
          stoppedAction={(build) => <StoppedBuildAction {...build} renewsAt={renewsAt} isBudgetLeft={isBudgetLeft} />}
        />
      )}
    </Renewal>
  ),
});
