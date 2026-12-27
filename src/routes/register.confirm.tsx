import { createFileRoute } from "@tanstack/react-router";

import { ConfirmScreen } from "../features/auth/ConfirmScreen.tsx";
import { requireLink } from "../features/auth/guards.ts";

export const Route = createFileRoute("/register/confirm")({ beforeLoad: requireLink, component: ConfirmScreen });
