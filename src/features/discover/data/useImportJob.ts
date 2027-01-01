import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import type { JobResponse, TrackHistoryImportJobResponse } from "../../../api/generated/museflow.schemas.ts";
import { jobsQuery } from "../../../api/jobs.ts";

function isImport(job: JobResponse): job is TrackHistoryImportJobResponse {
  return job.kind === "track_history_import";
}

/** The latest import of the history, if the API still has one: it keeps a job 30 days. */
export function useImportJob() {
  const { data, error, refetch } = useQuery(jobsQuery);

  return {
    job: data?.items.find(isImport),
    isRead: data !== undefined,
    failure: error && toFailure(error),
    retry: refetch,
  };
}
