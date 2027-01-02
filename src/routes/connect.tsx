import { createFileRoute } from "@tanstack/react-router";

import { LogoutButton } from "../features/account/LogoutButton.tsx";
import { requireSession } from "../features/auth/guards.ts";
import { ConnectScreen } from "../features/connect/ConnectScreen.tsx";

// Outside `_app`: no entries to leave by before Spotify is connected. A connected user may open it too, to connect
// again: an access revoked on Spotify's side still shows as connected (backlog/backend-requests.md, entry 5).
export const Route = createFileRoute("/connect")({
  // `undefined`, never left out: the router keeps the raw value of a parameter it gets no answer for.
  validateSearch: ({ failed }: Record<string, unknown>): { failed?: string | undefined } => ({
    failed: typeof failed === "string" ? failed : undefined,
  }),
  beforeLoad: requireSession,
  component: function Connect() {
    return <ConnectScreen failed={Route.useSearch().failed} logout={<LogoutButton kind="text" />} />;
  },
});
