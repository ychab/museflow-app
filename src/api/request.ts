import type { ProblemCode, ProblemDetails } from "./generated/museflow.schemas.ts";
import { postWithProgress } from "./upload.ts";

/** An answer of the API that is not a success. A screen translates its `code`, never its English `detail`. */
export class ApiError extends Error {
  readonly status: number;
  readonly headers: Headers;
  /** Null when the answer does not come from the API itself, as a proxy's error page. */
  readonly problem: ProblemDetails | null;

  constructor(response: Response, problem: ProblemDetails | null) {
    super(`The API answered ${response.status}`);
    this.name = "ApiError";
    this.status = response.status;
    this.headers = response.headers;
    this.problem = problem;
  }

  get code(): ProblemCode | null {
    return this.problem?.code ?? null;
  }
}

/**
 * What a call is made of: `onProgress` is told the share of the body that has left, for a file. `onAnswer` is given the
 * headers of a success, which the generated client does not give.
 */
export type ApiInit = RequestInit & { onProgress?: (share: number) => void; onAnswer?: (headers: Headers) => void };

/**
 * One call to the API, as it is given: no session, no second try. The app goes through `http`, which adds both.
 *
 * The bodies are trusted to be what the schema says: the backend's tests keep `openapi.json` true, and the e2e tests run
 * against the same commit.
 */
export async function request<T>(path: string, init: ApiInit): Promise<T> {
  const url = new URL(path, import.meta.env.VITE_API_URL);
  const response = init.onProgress ? await postWithProgress(url, init, init.onProgress) : await fetch(url, init);

  if (!response.ok) throw new ApiError(response, await readProblem(response));
  init.onAnswer?.(response.headers);

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- trusted, see above
  return (response.status === 204 ? undefined : await response.json()) as T;
}

async function readProblem(response: Response): Promise<ProblemDetails | null> {
  if (!response.headers.get("Content-Type")?.includes("json")) return null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- trusted, see above
  return (await response.json()) as ProblemDetails;
}
