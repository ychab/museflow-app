import { queryOptions } from "@tanstack/react-query";

import { userMeGet } from "./generated/museflow.ts";

/** The user's account, read by several features: one key, so that one call serves them all. */
export const meQuery = queryOptions({ queryKey: ["me"], queryFn: ({ signal }) => userMeGet({ signal }) });
