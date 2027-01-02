import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { playlistDiscoveryCreate } from "../../../api/generated/museflow.ts";
import { type CreateDiscoveryPlaylistJobInput, DiscoveryFocus } from "../../../api/generated/museflow.schemas.ts";
import { jobsQuery } from "../../../api/jobs.ts";
import { profilesQuery } from "../../../api/profiles.ts";

/** The directions a playlist may take, in the order they are offered. */
export const FOCUSES = Object.values(DiscoveryFocus);

/** Queues a discovery playlist. `renewsAt`: when the used up budget starts again, or null while some is left. */
export function useCreatePlaylist(renewsAt: string | null) {
  const queryClient = useQueryClient();
  const read = (queryKey: readonly string[]) => queryClient.invalidateQueries({ queryKey });
  const { mutate, isPending, error } = useMutation({
    mutationFn: (input: CreateDiscoveryPlaylistJobInput) => playlistDiscoveryCreate(input),
    // The job it queued is to be followed. Waited for: the screen that comes next has it.
    onSuccess: () => read(jobsQuery.queryKey),
    // A refusal says that what was read is out of date. Not the account: a Spotify found disconnected would replace the
    // form by `/connect`, and what was typed with it.
    onError: () => Promise.all([read(["budget"]), read(jobsQuery.queryKey), read(profilesQuery.queryKey)]),
  });

  const failure = error && toFailure(error);
  // The button already says that the budget is used up: not twice.
  const isSaid = renewsAt !== null && failure?.code === "llm_budget_exceeded";
  // The API's code for "a job of this kind is already there" does not name the playlist.
  const named = failure?.code === "job_already_active" ? { ...failure, code: "playlist_in_progress" } : failure;

  return { create: mutate, isPending, failure: isSaid ? null : named };
}
