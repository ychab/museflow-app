import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { historyQuery } from "../../../api/history.ts";
import { jobsQuery } from "../../../api/jobs.ts";
import { profileBuildOf, profilesQuery } from "../../../api/profiles.ts";

/** Where the profile of the user stands, and whether there is a history to build one from. */
export function useProfileBuild() {
  const history = useQuery(historyQuery);
  const jobs = useQuery(jobsQuery);
  const profiles = useQuery(profilesQuery);
  const error = history.error ?? jobs.error ?? profiles.error;

  return {
    build:
      history.data && jobs.data && profiles.data
        ? profileBuildOf(jobs.data.items, profiles.data.items, profiles.isFetching || profiles.isError)
        : null,
    hasHistory: (history.data?.items.length ?? 0) > 0,
    failure: error && toFailure(error),
    retry: () => {
      void history.refetch();
      void jobs.refetch();
      void profiles.refetch();
    },
  };
}
