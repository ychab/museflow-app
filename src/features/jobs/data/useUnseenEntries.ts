import { useQuery, useQueryClient } from "@tanstack/react-query";

const KEY = ["unseenEntries"];
const NONE: string[] = [];

/**
 * The entries with something new. In the cache, though no API gives them: the two frames of the app share them, and a
 * change of session empties it, so that the next user finds none.
 */
export function useUnseenEntries() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: KEY,
    // Never asked but after a reset: the data is there from the start.
    queryFn: () => NONE,
    initialData: NONE,
    staleTime: Infinity,
    gcTime: Infinity,
  });

  return {
    unseen: data,
    setUnseen: (change: (former: string[]) => string[]) =>
      // Each entry once, however many jobs ended on it.
      queryClient.setQueryData<string[]>(KEY, (former) => change([...new Set(former)])),
  };
}
