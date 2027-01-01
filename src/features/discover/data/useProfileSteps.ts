import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { jobsQuery } from "../../../api/jobs.ts";
import { profileBuildOf, profilesQuery } from "../../../api/profiles.ts";

/** Where the profile of the user stands: unknown while the profiles are not read. */
export function useProfileSteps() {
  const jobs = useQuery(jobsQuery);
  const { data, error, isFetching, refetch } = useQuery(profilesQuery);

  return {
    build: data && profileBuildOf(jobs.data?.items ?? [], data.items, isFetching),
    failure: error && toFailure(error),
    retry: refetch,
  };
}
