import { createFileRoute } from "@tanstack/react-router";

import { requireNoSession } from "../features/auth/guards.ts";
import { LoginScreen } from "../features/auth/LoginScreen.tsx";
import { internalPath } from "../lib/internalPath.ts";

type LoginSearch = {
  /** The screen to open once logged in. */
  redirect?: string | undefined;
  /** The user was logged in until the API ended the session: the screen says so. */
  ended?: true | undefined;
};

export const Route = createFileRoute("/login")({
  // `undefined`, never left out: the router keeps the raw value of a parameter it gets no answer for.
  validateSearch: ({ redirect, ended }: Record<string, unknown>): LoginSearch => ({
    redirect: internalPath(redirect),
    ended: ended === true ? true : undefined,
  }),
  beforeLoad: requireNoSession,
  component: function Login() {
    return <LoginScreen hasEnded={Route.useSearch().ended === true} />;
  },
});
