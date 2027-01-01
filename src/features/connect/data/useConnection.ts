import { useQuery } from "@tanstack/react-query";

import { userMeGet } from "../../../api/generated/museflow.ts";

/** Whether Spotify is connected: unknown while the account is not read, or when it cannot be. */
export function useConnection(): boolean | undefined {
  // The same key as the Account's reading of the user: one call serves both.
  const { data } = useQuery({ queryKey: ["me"], queryFn: ({ signal }) => userMeGet({ signal }) });

  return data && (data.providers ?? []).some(({ provider }) => provider === "spotify");
}
