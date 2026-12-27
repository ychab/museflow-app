import { useMutation } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { userLogin } from "../../../api/generated/museflow.ts";
import { openSession } from "../../../api/session.ts";

/** Opens the session. The guards of the routes then leave the login screen (guards.ts). */
export function useLogin() {
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) =>
      openSession(await userLogin({ username: credentials.email, password: credentials.password })),
  });

  const failure = error && toFailure(error);
  // The API calls `username` what the screen calls `email`.
  const fields = failure?.fields.map((field) => (field === "username" ? "email" : field)) ?? [];

  // Logged in, but this screen stays until the next one is loaded.
  return { logIn: mutate, isPending: isPending || isSuccess, failure: failure && { ...failure, fields } };
}
