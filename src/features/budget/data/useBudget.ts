import { useQuery } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { llmBudgetList } from "../../../api/generated/museflow.ts";

/** Nothing is left to spend: the only place that says when. */
export function isUsedUp(share: number) {
  return share >= 1;
}

/** The budget of the AI: its capped periods, none when nothing is capped, and the one that stops the user first. */
export function useBudget() {
  const { data, error, refetch } = useQuery({
    queryKey: ["budget"],
    queryFn: ({ signal }) => llmBudgetList({ signal }),
  });
  // On a tie, as when both are used up, the one that starts again last: the other's renewal would free nothing.
  const [mostUsed] =
    data?.items.toSorted((a, b) => b.used_share - a.used_share || Date.parse(b.resets_at) - Date.parse(a.resets_at)) ??
    [];

  return { periods: data?.items, mostUsed, failure: error && toFailure(error), retry: refetch };
}
