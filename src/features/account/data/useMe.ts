import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { meQuery } from "../../../api/me.ts";

export function useMe() {
  const { data, error, refetch } = useQuery(meQuery);

  return { me: data, failure: error && toFailure(error), retry: refetch };
}
