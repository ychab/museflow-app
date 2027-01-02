import type { Failure } from "../lib/failure.ts";
import { ApiError } from "./request.ts";

export function toFailure(error: Error): Failure {
  // `fetch` throws an error of its own when no answer came.
  if (!(error instanceof ApiError)) return { code: "network", waitSeconds: null, fields: [] };

  return {
    code: error.code,
    // A used up budget is not a wait: the paid button says the day it starts again.
    waitSeconds: error.code === "llm_budget_exceeded" ? null : secondsToWait(error.headers.get("Retry-After")),
    fields: (error.problem?.errors ?? []).flatMap(({ loc }) => (Array.isArray(loc) ? [String(loc.at(-1))] : [])),
  };
}

/** `Retry-After` is a number of seconds or a date: the API sends both, and the web allows both. */
function secondsToWait(after: string | null) {
  if (after === null) return null;
  const seconds = Number(after);
  return Number.isNaN(seconds) ? Math.max((Date.parse(after) - Date.now()) / 1000, 0) : seconds;
}
