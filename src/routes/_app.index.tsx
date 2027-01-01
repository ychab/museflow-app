import { createFileRoute } from "@tanstack/react-router";

import { DiscoverScreen } from "../features/discover/DiscoverScreen.tsx";

export const Route = createFileRoute("/_app/")({ component: DiscoverScreen });
