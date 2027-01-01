import { useHistory } from "./useHistory.ts";
import { useImportJob } from "./useImportJob.ts";

/** What the first steps are drawn from: the history the account has, and its latest import. */
export function useFirstSteps() {
  const history = useHistory();
  const imported = useImportJob();

  // A finished import says so before the tracks are read again.
  const hasHistory = history.hasHistory || (imported.job?.result?.unique_track_ids ?? 0) > 0;

  function retry() {
    void history.retry();
    void imported.retry();
  }

  return {
    job: imported.job,
    hasHistory,
    // Without the jobs, a history is enough: only a user with none may have an import to follow.
    isReady: history.hasHistory !== undefined && (imported.isRead || (imported.failure !== null && hasHistory)),
    failure: history.failure ?? (history.hasHistory === false ? imported.failure : null),
    retry,
  };
}
