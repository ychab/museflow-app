import { ApiError, request } from "./request.ts";
import { endSession, getAccessToken } from "./session.ts";

/**
 * Every call of the generated client goes through here, with the access token of the session when there is one.
 *
 * A call the API refused for its token did nothing: it is safe to send again with a new one, once.
 */
export async function http<T>(path: string, init: RequestInit): Promise<T> {
  const token = await getAccessToken();
  if (token === null) return request<T>(path, init);

  try {
    return await request<T>(path, withToken(init, token));
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.code === "user_session_ended") await endSession(token);
    if (error.code !== "access_token_expired" && error.code !== "access_token_invalid") throw error;

    const renewed = await getAccessToken(token);
    if (renewed === null) throw error;
    return request<T>(path, withToken(init, renewed));
  }
}

function withToken(init: RequestInit, token: string): RequestInit {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return { ...init, headers };
}
