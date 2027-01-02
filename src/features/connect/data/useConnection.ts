import { useQuery } from "@tanstack/react-query";

import { meQuery } from "../../../api/me.ts";

/** Whether Spotify is connected: unknown while the account is not read, or when it cannot be. */
export function useConnection(): boolean | undefined {
  const { data } = useQuery(meQuery);

  return data && (data.providers ?? []).some(({ provider }) => provider === "spotify");
}
