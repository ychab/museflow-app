import { createFileRoute } from "@tanstack/react-router";

import { AccountScreen } from "../features/account/AccountScreen.tsx";

export const Route = createFileRoute("/_app/account")({ component: AccountScreen });
