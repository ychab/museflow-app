import { createFileRoute } from "@tanstack/react-router";

import { requireSession } from "../features/auth/guards.ts";
import { CallbackScreen } from "../features/connect/CallbackScreen.tsx";
import { requireCallback, takeSecrets } from "../features/connect/guards.ts";

export const Route = createFileRoute("/spotify/callback")({
  // In this order: the secrets leave the address before a login is asked.
  beforeLoad: (context) => {
    takeSecrets(context);
    requireSession(context);
    requireCallback();
  },
  component: CallbackScreen,
  // Downloaded with the app: Spotify's answer is in memory only, and "Try again" after a failed download would lose it.
  codeSplitGroupings: [],
});
