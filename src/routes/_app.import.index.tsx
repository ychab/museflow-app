import { createFileRoute } from "@tanstack/react-router";

import { ImportScreen } from "../features/import/ImportScreen.tsx";

export const Route = createFileRoute("/_app/import/")({ component: ImportScreen });
