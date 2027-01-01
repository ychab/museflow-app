import { useQuery, useQueryClient } from "@tanstack/react-query";

import { DEFAULT_SECONDS, jobsQuery, readJob } from "../../../api/jobs.ts";

/**
 * Reads a running job at the pace of the API's `Retry-After`, into the list of the jobs. The library rests while the tab
 * is hidden, and reads at once when it is back. Called once for a job: a second caller would double the pace.
 */
export function useFollowJob(id: string) {
  const queryClient = useQueryClient();

  useQuery({
    queryKey: ["job", id],
    queryFn: async ({ signal }) => {
      const { job, seconds } = await readJob(id, signal);
      // The cached one: a job is only followed once the list is read.
      const page = await queryClient.ensureQueryData(jobsQuery);
      queryClient.setQueryData(jobsQuery.queryKey, {
        ...page,
        items: page.items.map((listed) => (listed.id === id ? job : listed)),
      });
      return seconds;
    },
    // A reading that fails keeps the last pace, and the next one is tried.
    refetchInterval: ({ state }) => (state.data ?? DEFAULT_SECONDS) * 1000,
  });
}
