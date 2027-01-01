import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useRef } from "react";

import type { JobResponse } from "../../../api/generated/museflow.schemas.ts";
import { hasEnded, jobsQuery } from "../../../api/jobs.ts";

/**
 * The jobs still to follow. `onEnd` is told those that ended since the first reading of the list, whether they were seen
 * running or not: a short job may end before it is ever read.
 */
export function useRunningJobs(onEnd: (ended: JobResponse[]) => void) {
  const queryClient = useQueryClient();
  const { data } = useQuery(jobsQuery);
  /** The jobs already over: null before the first reading. */
  const over = useRef<Set<string>>(null);

  const report = useEffectEvent((ended: JobResponse[]) => {
    // What a job spends or brings is read again: its cost, the tracks of an import, and the profile of a build.
    void queryClient.invalidateQueries({ queryKey: ["budget"] });
    if (ended.some(({ kind }) => kind === "track_history_import")) {
      void queryClient.invalidateQueries({ queryKey: ["history"] });
    }
    if (ended.some(({ kind }) => kind === "taste_build")) {
      void queryClient.invalidateQueries({ queryKey: ["profiles"] });
    }
    onEnd(ended);
  });

  useEffect(() => {
    // Forgotten with the list, as when another account logs in from another tab.
    if (!data) {
      over.current = null;
      return;
    }
    const known = over.current;
    const ended = data.items.filter(hasEnded);
    over.current = new Set([...(known ?? []), ...ended.map(({ id }) => id)]);
    const fresh = known ? ended.filter(({ id }) => !known.has(id)) : [];
    if (fresh.length > 0) report(fresh);
  }, [data]);

  return data?.items.filter((job) => !hasEnded(job)) ?? [];
}
