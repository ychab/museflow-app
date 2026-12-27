import { useMutation } from "@tanstack/react-query";

import { toFailure } from "../../../api/failure.ts";
import { userRegisterConfirm } from "../../../api/generated/museflow.ts";
import { openSession } from "../../../api/session.ts";
import { forgetLinkToken, readLinkToken } from "./linkToken.ts";

/** Creates the account and opens its session. The guard of the route then leaves the screen (guards.ts). */
export function useConfirmRegistration() {
  const { mutate, isPending, isSuccess, error, variables } = useMutation({
    mutationFn: async (confirmation: { token: string; password: string }) => {
      const tokens = await userRegisterConfirm(confirmation);
      forgetLinkToken();
      await openSession(tokens);
    },
  });

  // Forgotten once used, before the app has left this screen: the one just sent keeps the form in place until then.
  const token = readLinkToken() ?? variables?.token ?? null;

  // Done, but this screen stays until the next one is loaded: the used link must not be sent again.
  const isWaiting = isPending || isSuccess;

  const failure = error && toFailure(error);
  // A damaged link, too long to be a secret: for the user, a link that no longer works.
  if (failure?.fields.includes("token")) {
    return { token, confirm: mutate, isPending: isWaiting, failure: { ...failure, code: "link_invalid", fields: [] } };
  }

  return { token, confirm: mutate, isPending: isWaiting, failure };
}
