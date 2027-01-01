import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent } from "react";

import { toFailure } from "../../../api/failure.ts";
import { providerConnectComplete } from "../../../api/generated/museflow.ts";
import { type Callback, takeCallback } from "./callback.ts";
import { redirectUri } from "./redirectUri.ts";

/**
 * Ends the connection with what the provider sent back, once, then says how it went: null, or the code of the failure.
 *
 * Not a mutation: its state would be lost when React mounts the screen twice, as it does in development.
 */
export function useCompleteConnection(onEnd: (failed: string | null) => void) {
  const queryClient = useQueryClient();

  const complete = useEffectEvent(async (callback: Callback) => {
    // For the user, a refusal at Spotify reads as an agreement that expired.
    if (callback === "refused") {
      onEnd("oauth_state_invalid");
      return;
    }

    const failed = await providerConnectComplete("spotify", callback, { redirect_uri: redirectUri() }).then(
      () => null,
      (error: Error) => toFailure(error).code ?? "unknown",
    );
    if (failed !== null) {
      onEnd(failed);
      return;
    }
    // What was read before says "not connected": the next screen must not believe it.
    queryClient.removeQueries({ queryKey: ["me"] });
    onEnd(null);
  });

  useEffect(() => {
    const callback = takeCallback();
    if (callback !== null) void complete(callback);
  }, []);
}
