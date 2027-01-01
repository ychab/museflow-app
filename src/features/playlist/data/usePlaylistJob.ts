import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { hasEnded, jobsQuery, readJob } from "../../../api/jobs.ts";
import { isDiscovery, playlistStepOf } from "../../../api/playlistJobs.ts";

// What the API answers for a job that is not one of this user.
const UNKNOWN_JOB = "job_not_found";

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
    queryFn: ({ signal }) => readJob(String(id), signal),
    enabled: id !== undefined && !jobs.isPending && !listed,
    // A job that is not in the list has no follower: read here until it ends.
    refetchInterval: ({ state }) => (state.data && !hasEnded(state.data.job) ? state.data.seconds * 1000 : false),
  });

  const job = listed ?? alone.data?.job;
  const failure = !job && alone.error ? toFailure(alone.error) : null;

  const discovery = job && isDiscovery(job) ? job : undefined;

  return {
    job: discovery,
    step: discovery ? playlistStepOf(discovery) : "unknown",
    isPending: id !== undefined && !job && !alone.error,
    isMissing: (job !== undefined && !isDiscovery(job)) || failure?.code === UNKNOWN_JOB,
    failure,
    retry: () => {
      void jobs.refetch();
      void alone.refetch();
    },
  };
}
