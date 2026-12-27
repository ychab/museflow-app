import { useMutation } from "@tanstack/react-query";

import { userLogout } from "../../../api/generated/museflow.ts";
import { closeSession } from "../../../api/session.ts";

export function useLogout() {
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      try {
        await userLogout();
      } catch {
        // Offline, or a session already over: a user who logs out leaves this device whatever the API says. Accepted
        // risk: the session, whose tokens are now forgotten, may live on the server until it expires.
      }
      await closeSession();
    },
  });

  return { logOut: mutate, isPending };
}
