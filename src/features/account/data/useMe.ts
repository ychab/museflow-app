import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { userMeGet } from "../../../api/generated/museflow.ts";

export function useMe() {
  const { data, error, refetch } = useQuery({ queryKey: ["me"], queryFn: ({ signal }) => userMeGet({ signal }) });

  return { me: data, failure: error && toFailure(error), retry: refetch };
}
