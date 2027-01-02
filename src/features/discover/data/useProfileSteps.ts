import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { jobsQuery } from "../../../api/jobs.ts";
import { profileBuildOf, profilesQuery } from "../../../api/profiles.ts";

/**
 * Where the profile of the user stands: unknown while the profiles are not read, and while the jobs are not for a profile
 * left unfinished, which only they tell apart from a paused build.
 */
export function useProfileSteps() {
  const jobs = useQuery(jobsQuery);
  const { data, error, isFetching, refetch } = useQuery(profilesQuery);

  const needsJobs = !jobs.data && data?.items.some(({ status }) => status === "building");
  const failed = error ?? (needsJobs ? jobs.error : null);

  return {
    build:
      data && !needsJobs ? profileBuildOf(jobs.data?.items ?? [], data.items, isFetching || error !== null) : undefined,
    failure: failed && toFailure(failed),
    retry: refetch,
  };
}
