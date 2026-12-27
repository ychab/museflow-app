import { useMutation } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { userRegisterConfirm } from "../../../api/generated/museflow.ts";
import { openSession } from "../../../api/session.ts";
import { forgetLinkToken } from "./linkToken.ts";

/** Creates the account and opens its session. The guard of the route then leaves the screen (guards.ts). */
export function useConfirmRegistration() {
  const { mutate, isPending, error } = useMutation({
    mutationFn: async (confirmation: { token: string; password: string }) => {
      const tokens = await userRegisterConfirm(confirmation);
      forgetLinkToken();
      await openSession(tokens);
    },
  });

  const failure = error && toFailure(error);
  // A damaged link, too long to be a secret: for the user, a link that no longer works.
  if (failure?.fields.includes("token")) {
    return { confirm: mutate, isPending, failure: { ...failure, code: "link_invalid", fields: [] } };
  }

  return { confirm: mutate, isPending, failure };
}
