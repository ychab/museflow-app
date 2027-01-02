import { useHistory } from "./useHistory.ts";
import { useImportJob } from "./useImportJob.ts";
import { usePlaylistStep } from "./usePlaylistStep.ts";
import { useProfileSteps } from "./useProfileSteps.ts";

/** What the first steps are drawn from: the history the account has, its latest import, and its profile. */
export function useFirstSteps() {
  const history = useHistory();
  const imported = useImportJob();
  const profile = useProfileSteps();
  const playlist = usePlaylistStep();

  // A finished import says so before the tracks are read again.
  const hasHistory = history.hasHistory || (imported.job?.result?.unique_track_ids ?? 0) > 0;

  function retry() {
    void history.retry();
    void imported.retry();
    void profile.retry();
  }

  return {
    job: imported.job,
    build: profile.build,
    playlist,
    hasHistory,
    // Without the jobs, a history is enough: only a user with none may have an import to follow.
    isReady:
      history.hasHistory !== undefined &&
      profile.build !== undefined &&
      (imported.isRead || (imported.failure !== null && hasHistory)),
    failure: history.failure ?? profile.failure ?? (history.hasHistory === false ? imported.failure : null),
    retry,
  };
}
