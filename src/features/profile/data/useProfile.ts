import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { profileQuery } from "../../../api/profiles.ts";

/** A profile in full: what the AI drew, and what it was built from. */
export function useProfile(name: string | undefined) {
  const { data, error, refetch } = useQuery({ ...profileQuery(name ?? ""), enabled: name !== undefined });

  return { profile: data, failure: error && toFailure(error), retry: refetch };
}
