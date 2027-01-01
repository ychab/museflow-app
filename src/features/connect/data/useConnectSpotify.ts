import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";

import { toFailure } from "../../../api/failure.ts";
import { providerConnect } from "../../../api/generated/museflow.ts";
import type { Failure } from "../../../lib/failure.ts";
import { isOpenable } from "../../../lib/externalUrl.ts";
import { redirectUri } from "./redirectUri.ts";

const REFUSED_ADDRESS: Failure = { code: null, waitSeconds: null, fields: [] };

/** Sends the browser to Spotify, which asks for the user's agreement and then sends it back. */
export function useConnectSpotify() {
  const { mutate, reset, data, isPending, isSuccess, error } = useMutation({
    mutationFn: async () => {
      const { authorization_url: address } = await providerConnect("spotify", { redirect_uri: redirectUri() });
      if (!isOpenable(address)) return false;
      location.assign(address);
      return true;
    },
  });

  // "Back" from Spotify may restore this page as it was left, its button still waiting.
  useEffect(() => {
    const restore = ({ persisted }: PageTransitionEvent) => {
      if (persisted) reset();
    };
    addEventListener("pageshow", restore);
    return () => removeEventListener("pageshow", restore);
  }, [reset]);

  const failure = data === false ? REFUSED_ADDRESS : error && toFailure(error);

  // Opened, but this screen stays until the browser has left it.
  return { connect: () => mutate(), isPending: isPending || (isSuccess && data), failure };
}
