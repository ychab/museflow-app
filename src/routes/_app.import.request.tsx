import { createFileRoute } from "@tanstack/react-router";

import { RequestHistoryScreen } from "../features/import/RequestHistoryScreen.tsx";

export const Route = createFileRoute("/_app/import/request")({ component: RequestHistoryScreen });
