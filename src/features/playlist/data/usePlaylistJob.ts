import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { jobGet } from "../../../api/generated/museflow.ts";
import { jobsQuery } from "../../../api/jobs.ts";
import { isDiscovery, playlistStepOf } from "../../../api/playlistJobs.ts";

// What the API answers for a job that is not one of this user.
const UNKNOWN_JOB = new Set(["job_not_found", "not_found", "validation_error"]);

/**
 * The job of a discovery playlist: from the list of the jobs, which the followed ones are written into, or read alone
 * when it is not in it. `isMissing`: this user has no such playlist job.
 */
export function usePlaylistJob(id: string | undefined) {
  const jobs = useQuery(jobsQuery);
  const listed = jobs.data?.items.find((job) => job.id === id);
  const alone = useQuery({
    // Not the key of the follower of a running job, which holds its pace.
    queryKey: ["playlistJob", id],
    queryFn: ({ signal }) => jobGet(String(id), { signal }),
    enabled: id !== undefined && !jobs.isPending && !listed,
  });

  const job = listed ?? alone.data;
  const failure = !job && alone.error ? toFailure(alone.error) : null;

  const discovery = job && isDiscovery(job) ? job : undefined;

  return {
    job: discovery,
    step: discovery ? playlistStepOf(discovery) : "unknown",
    isPending: id !== undefined && !job && !alone.error,
    isMissing: (job !== undefined && !isDiscovery(job)) || UNKNOWN_JOB.has(failure?.code ?? ""),
    failure,
    retry: () => {
      void jobs.refetch();
      void alone.refetch();
    },
  };
}
