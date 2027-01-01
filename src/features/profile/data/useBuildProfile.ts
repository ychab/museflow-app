import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { tasteProfileBuild } from "../../../api/generated/museflow.ts";
import { jobsQuery } from "../../../api/jobs.ts";
import { profilesQuery } from "../../../api/profiles.ts";

/**
 * Queues the build of a profile, or the rest of one that stopped: the same title goes on where it was. `renewsAt`: when
 * the used up budget starts again, or null while some is left.
 */
export function useBuildProfile(renewsAt: string | null) {
  const queryClient = useQueryClient();
  const read = (queryKey: readonly string[]) => queryClient.invalidateQueries({ queryKey });
  const { mutate, isPending, error } = useMutation({
    mutationFn: (title: string) => tasteProfileBuild({ title }),
    // The job it queued is to be followed. Waited for: the screen that comes next has it.
    onSuccess: () => read(jobsQuery.queryKey),
    // A refusal says that what was read is out of date: a budget used up, a build queued or a profile made elsewhere.
    onError: () => Promise.all([read(["budget"]), read(jobsQuery.queryKey), read(profilesQuery.queryKey)]),
  });

  const failure = error && toFailure(error);
  // The button already says that the budget is used up: not twice.
  const isSaid = renewsAt !== null && failure?.code === "llm_budget_exceeded";
  // The API's code for "a job of this kind is already there" does not name the build.
  const named = failure?.code === "job_already_active" ? { ...failure, code: "taste_build_in_progress" } : failure;

  return { build: mutate, isPending, failure: isSaid ? null : named };
}
