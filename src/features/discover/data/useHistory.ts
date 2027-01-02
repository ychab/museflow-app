import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { historyQuery } from "../../../api/history.ts";

/** Whether a listening history was imported: unknown while it is not read, or when it cannot be. */
export function useHistory() {
  const { data, error, refetch } = useQuery(historyQuery);

  return { hasHistory: data && data.items.length > 0, failure: error && toFailure(error), retry: refetch };
}
