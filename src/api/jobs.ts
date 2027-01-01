import { queryOptions } from "@tanstack/react-query";

import { jobList } from "./generated/museflow.ts";
import type { JobResponse } from "./generated/museflow.schemas.ts";

/**
 * The user's background jobs, the newest first: where a job is found again after a reload or on another device. Here, as
 * several features read this one list: what follows a running job writes each reading into it.
 */
export const jobsQuery = queryOptions({
  queryKey: ["jobs"],
  queryFn: ({ signal }) => jobList(undefined, { signal }),
});

export function hasEnded({ status }: JobResponse) {
  return status === "done" || status === "failed";
}
