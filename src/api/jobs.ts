import { queryOptions } from "@tanstack/react-query";

import { jobGet, jobList } from "./generated/museflow.ts";
import type { JobResponse } from "./generated/museflow.schemas.ts";

/**
 * The user's background jobs, the newest first: where a job is found again after a reload or on another device. Here, as
 * several features read this one list: what follows a running job writes each reading into it.
 */
export const jobsQuery = queryOptions({
  queryKey: ["jobs"],
  queryFn: ({ signal }) => jobList(undefined, { signal }),
});

/** The pace when the API names none. */
export const DEFAULT_SECONDS = 5;

/** Reads one job, with the delay the API asks for before the next reading. */
export async function readJob(id: string, signal: AbortSignal) {
  const answer: { after?: string | null } = {};
  const job = await jobGet(id, { signal, onAnswer: (headers) => (answer.after = headers.get("Retry-After")) });
  // None once the job has ended, when it is no longer asked.
  return { job, seconds: Number(answer.after ?? DEFAULT_SECONDS) };
}

export function hasEnded({ status }: JobResponse) {
  return status === "done" || status === "failed";
}
