import { useMutation } from "@tanstack/react-query";

import { userLogout } from "../../../api/generated/museflow.ts";
import { closeSession } from "../../../api/session.ts";

/**
 * Past this, the API is taken for silent: the next user of the device must not find the session open. It covers the renewal
 * of an expired access token, which is left to end on its own: cut short, it could lose the new refresh token.
 */
const TIMEOUT_MS = 5000;

function expiry(signal: AbortSignal): Promise<never> {
  return new Promise((_, reject) => signal.addEventListener("abort", () => reject(new Error("Too slow"))));
}

export function useLogout() {
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      try {
        const deadline = AbortSignal.timeout(TIMEOUT_MS);
        await Promise.race([userLogout({ signal: deadline }), expiry(deadline)]);
      } catch {
        // Offline, too slow, or a session already over: a user who logs out leaves this device whatever the API says. Accepted
        // risk: the session, whose tokens are now forgotten, may live on the server until it expires.
      }
      closeSession();
    },
  });

  return { logOut: mutate, isPending };
}
