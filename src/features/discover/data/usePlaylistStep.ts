import { useQuery } from "@tanstack/react-query";

import { jobsQuery } from "../../../api/jobs.ts";
import { isDiscovery, playlistStepOf } from "../../../api/playlistJobs.ts";

/** The latest discovery playlist asked for, if the API still has its job. */
export function usePlaylistStep() {
  const { data } = useQuery(jobsQuery);

  const job = data?.items.find(isDiscovery);
  const isMaking = job?.status === "pending" || job?.status === "running";

  // `making`: the step it is at, while it is being made.
  return job && { ...job, making: isMaking ? playlistStepOf(job) : null };
}
