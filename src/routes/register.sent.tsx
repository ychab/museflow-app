import { createFileRoute } from "@tanstack/react-router";

import { requireAddress, requireNoSession } from "../features/auth/guards.ts";
import { MailboxScreen } from "../features/auth/MailboxScreen.tsx";

export const Route = createFileRoute("/register/sent")({
  beforeLoad: (context) => {
    requireNoSession(context);
    requireAddress(context);
  },
  component: MailboxScreen,
});
