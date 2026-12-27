import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

import { forgetSentAddress } from "./data/sentAddress.ts";
import { onSessionChange, sessionState } from "./data/session.ts";

/**
 * When a session opens or ends, in this tab or in another: forgets the data of the former user, then asks the guards again,
 * which leave the screen if it has no reason to be there any more.
 */
export function SessionWatcher() {
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(
    () =>
      onSessionChange(() => {
        forgetSentAddress();
        // Another user: a screen already open must ask again, which a mere removal does not tell it. Nobody: it has nothing
        // left to ask, and the guards close it.
        if (sessionState() === "open") void queryClient.resetQueries();
        else queryClient.removeQueries();
        void router.invalidate();
      }),
    [queryClient, router],
  );

  return null;
}
