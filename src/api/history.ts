import { queryOptions } from "@tanstack/react-query";

import { trackSearch } from "./generated/museflow.ts";

/** One track of the imported history, or none. Here, as several features ask whether there is a history. */
export const historyQuery = queryOptions({
  queryKey: ["history"],
  // One track is enough, and only the tracks can say: the API keeps the job of an import 30 days.
  queryFn: ({ signal }) => trackSearch({ provider: "spotify", source: "history", limit: 1 }, { signal }),
});
