import { createFileRoute } from "@tanstack/react-router";

import { requireSession } from "../features/auth/guards.ts";
import { DiscoverScreen } from "../features/discover/DiscoverScreen.tsx";

export const Route = createFileRoute("/")({ beforeLoad: requireSession, component: DiscoverScreen });
