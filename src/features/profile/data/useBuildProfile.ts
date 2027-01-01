import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { tasteProfileBuild } from "../../../api/generated/museflow.ts";
import { jobsQuery } from "../../../api/jobs.ts";

/** Queues the build of a profile, or the rest of one that stopped: the same title goes on where it was. */
export function useBuildProfile() {
  const queryClient = useQueryClient();
  const { mutate, isPending, error } = useMutation({
    mutationFn: (title: string) => tasteProfileBuild({ title }),
    // The job it queued is to be followed. Waited for: the screen that comes next has it.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: jobsQuery.queryKey }),
    // A refusal may say that the budget is used up: read again, it blocks the button and says until when.
    onError: () => queryClient.invalidateQueries({ queryKey: ["budget"] }),
  });

  const failure = error && toFailure(error);

  return { build: mutate, isPending, failure };
}
