import { createFileRoute } from "@tanstack/react-router";

import { PrivacyScreen } from "../features/privacy/PrivacyScreen.tsx";

export const Route = createFileRoute("/privacy/")({
  component: function Privacy() {
    return <PrivacyScreen isLoggedIn={Route.useRouteContext().isLoggedIn} />;
  },
});
