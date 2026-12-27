import type { Failure } from "../lib/failure.ts";
import { ApiError } from "./request.ts";

export function toFailure(error: Error): Failure {
  // `fetch` throws an error of its own when no answer came.
  if (!(error instanceof ApiError)) return { code: "network", waitSeconds: null, fields: [] };

  const wait = error.headers.get("Retry-After");
  return {
    code: error.code,
    waitSeconds: wait === null ? null : Number(wait),
    fields: (error.problem?.errors ?? []).flatMap(({ loc }) => (Array.isArray(loc) ? [String(loc.at(-1))] : [])),
  };
}
