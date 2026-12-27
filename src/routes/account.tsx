import { createFileRoute } from "@tanstack/react-router";

import { AccountScreen } from "../features/account/AccountScreen.tsx";
import { requireSession } from "../features/auth/guards.ts";

export const Route = createFileRoute("/account")({ beforeLoad: requireSession, component: AccountScreen });
