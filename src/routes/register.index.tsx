import { createFileRoute } from "@tanstack/react-router";

import { requireNoSession } from "../features/auth/guards.ts";
import { RegisterScreen } from "../features/auth/RegisterScreen.tsx";

export const Route = createFileRoute("/register/")({ beforeLoad: requireNoSession, component: RegisterScreen });
