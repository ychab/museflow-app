import { createFileRoute } from "@tanstack/react-router";

import { RateScreen } from "../features/rate/RateScreen.tsx";

export const Route = createFileRoute("/_app/rate")({ component: RateScreen });
