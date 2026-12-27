import type { ProblemCode, ProblemDetails } from "../../../src/api/generated/museflow.schemas.ts";

/** The body of an error, as the API writes it. */
export function problem(status: number, code: ProblemCode, errors?: ProblemDetails["errors"]): ProblemDetails {
  return {
    title: "Refused",
    status,
    detail: "In English, never shown",
    instance: "/",
    code,
    ...(errors && { errors }),
  };
}
