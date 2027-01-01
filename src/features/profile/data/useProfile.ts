import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { MoodTag, type TasteProfileResponse } from "../../../api/generated/museflow.schemas.ts";
import { profileQuery } from "../../../api/profiles.ts";

const MOODS = new Set<string>(Object.values(MoodTag));

// The API files moods among the genres (backlog/backend-requests.md, 32): each era says its own.
function genresOnly(weights: Record<string, number>) {
  return Object.fromEntries(Object.entries(weights).filter(([tag]) => !MOODS.has(tag)));
}

function withGenresOnly(read: TasteProfileResponse): TasteProfileResponse {
  const { core_identity: always, current_vibe: now } = read.profile;
  return { ...read, profile: { ...read.profile, core_identity: genresOnly(always), current_vibe: genresOnly(now) } };
}

/** A profile in full: what the AI drew, and what it was built from. */
export function useProfile(name: string | undefined) {
  const { data, error, refetch } = useQuery({
    ...profileQuery(name ?? ""),
    enabled: name !== undefined,
    select: withGenresOnly,
  });

  return { profile: data, failure: error && toFailure(error), retry: refetch };
}
