import { useMutation } from "@tanstack/react-query";

import { userLogout } from "../../../api/generated/museflow.ts";
import { closeSession } from "../../../api/session.ts";

/**
 * Past this, the API is taken for silent: the next user of the device must not find the session open. It bounds the logout
 * alone: with an access token to renew first, the wait is the renewal's, 15 s at most for this tab (ticket 0024).
 */
const TIMEOUT_MS = 5000;

export function useLogout() {
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      try {
        await userLogout({ signal: AbortSignal.timeout(TIMEOUT_MS) });
      } catch {
        // Offline, too slow, or a session already over: a user who logs out leaves this device whatever the API says. Accepted
        // risk: the session, whose tokens are now forgotten, may live on the server until it expires.
      }
      await closeSession();
    },
  });

  return { logOut: mutate, isPending };
}
