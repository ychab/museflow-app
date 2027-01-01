import { useQuery, useQueryClient } from "@tanstack/react-query";

import { jobGet } from "../../../api/generated/museflow.ts";
import { jobsQuery } from "../../../api/jobs.ts";

/** The pace when the API names none. */
const DEFAULT_SECONDS = 5;

/**
 * Reads a running job at the pace of the API's `Retry-After`, into the list of the jobs. The library rests while the tab
 * is hidden, and reads at once when it is back. Called once for a job: a second caller would double the pace.
 */
export function useFollowJob(id: string) {
  const queryClient = useQueryClient();

  useQuery({
    queryKey: ["job", id],
    queryFn: async ({ signal }) => {
      const answer: { after?: string | null } = {};
      const job = await jobGet(id, { signal, onAnswer: (headers) => (answer.after = headers.get("Retry-After")) });
      // The cached one: a job is only followed once the list is read.
      const page = await queryClient.ensureQueryData(jobsQuery);
      queryClient.setQueryData(jobsQuery.queryKey, {
        ...page,
        items: page.items.map((listed) => (listed.id === id ? job : listed)),
      });
      // None once the job has ended, when this is no longer asked.
      return Number(answer.after ?? DEFAULT_SECONDS);
    },
    // A reading that fails keeps the last pace, and the next one is tried.
    refetchInterval: ({ state }) => (state.data ?? DEFAULT_SECONDS) * 1000,
  });
}
