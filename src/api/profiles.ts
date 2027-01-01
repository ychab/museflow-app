import { queryOptions } from "@tanstack/react-query";

import { tasteProfileGet, tasteProfileList } from "./generated/museflow.ts";
import type { JobResponse, TasteBuildJobResponse, TasteProfileSummaryResponse } from "./generated/museflow.schemas.ts";

// Here, as several features show where the profile of the user stands.

export const profilesQuery = queryOptions({
  queryKey: ["profiles"],
  queryFn: ({ signal }) => tasteProfileList(undefined, { signal }),
});

export function profileQuery(name: string) {
  return queryOptions({ queryKey: ["profile", name], queryFn: ({ signal }) => tasteProfileGet(name, { signal }) });
}

/** A build that ended before the profile was complete. */
export type StoppedBuild = {
  /** What the user typed: sent again, the API goes on from where it was. */
  title: string;
  /** Paused by a limit or a failure of the AI, rather than failed for good. */
  isPaused: boolean;
  code: string | null;
  /** From when sending it again may work, when the API knows. */
  retryAt: string | null;
};

export type ProfileBuild =
  | { state: "none" }
  | { state: "running"; job: TasteBuildJobResponse }
  | ({ state: "stopped" } & StoppedBuild)
  | { state: "ready"; name: string; title: string };

const PAUSES = new Set(["taste_build_paused", "llm_budget_exceeded", "rate_limited"]);

function isBuild(job: JobResponse): job is TasteBuildJobResponse {
  return job.kind === "taste_build";
}

/**
 * Where the profile stands, from the latest build job and the profiles: the API keeps a job 30 days, the profile says
 * the rest. `isReading`: the profiles are being read again, as when a build has just ended.
 */
export function profileBuildOf(
  jobs: JobResponse[],
  profiles: TasteProfileSummaryResponse[],
  isReading: boolean,
): ProfileBuild {
  const job = jobs.find(isBuild);
  if (job?.status === "pending" || job?.status === "running") return { state: "running", job };

  const finished = profiles.filter(({ status }) => status === "finished");
  if (job?.status === "failed" && !finished.some(({ name }) => name === job.input.name)) {
    const code = job.error?.code ?? null;
    return {
      state: "stopped",
      title: job.input.title,
      isPaused: PAUSES.has(code ?? ""),
      code,
      retryAt: job.error?.retry_at ?? null,
    };
  }

  const ready = finished.find(({ is_default }) => is_default) ?? finished[0];
  if (ready) return { state: "ready", name: ready.name, title: ready.title };
  if (job?.status === "done" && isReading) return { state: "ready", name: job.input.name, title: job.input.title };

  // A profile left unfinished whose job the API has forgotten.
  const unfinished = profiles.find(({ status }) => status === "building");
  if (unfinished) {
    return { state: "stopped", title: unfinished.title, isPaused: true, code: "taste_build_paused", retryAt: null };
  }
  return { state: "none" };
}
