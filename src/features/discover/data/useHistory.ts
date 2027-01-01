import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { trackSearch } from "../../../api/generated/museflow.ts";

/** Whether a listening history was imported: unknown while it is not read, or when it cannot be. */
export function useHistory() {
  const { data, error, refetch } = useQuery({
    queryKey: ["history"],
    // One track is enough, and only the tracks can say: the API keeps the job of an import 30 days.
    queryFn: ({ signal }) => trackSearch({ provider: "spotify", source: "history", limit: 1 }, { signal }),
  });

  return { hasHistory: data && data.items.length > 0, failure: error && toFailure(error), retry: refetch };
}
