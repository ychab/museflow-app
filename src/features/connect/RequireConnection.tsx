import { Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { useConnection } from "./data/useConnection.ts";

/**
 * Nothing works without Spotify: a user known to be without it connects first. The screen does not wait to know: a slow
 * API would hold back the logout too.
 */
export function RequireConnection({ children }: { children: ReactNode }) {
  const isConnected = useConnection();

  return isConnected === false ? <Navigate to="/connect" replace /> : children;
}
