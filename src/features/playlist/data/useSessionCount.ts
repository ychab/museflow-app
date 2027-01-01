import { useEffect, useState } from "react";

import { onSessionChange } from "../../../api/session.ts";

/**
 * Counts the sessions that opened or ended, here or in another tab. As a `key`, it empties what a user typed: the next
 * one must neither see it nor send it.
 */
export function useSessionCount() {
  const [count, setCount] = useState(0);
  useEffect(() => onSessionChange(() => setCount((former) => former + 1)), []);
  return count;
}
