import type { ReactNode } from "react";

import { isUsedUp, useBudget } from "./data/useBudget.ts";

/** Hands to a paid action when its used up budget starts again, or null while some is left. */
export function Renewal({ children }: { children: (renewsAt: string | null) => ReactNode }) {
  const { mostUsed } = useBudget();

  return children(mostUsed && isUsedUp(mostUsed.used_share) ? mostUsed.resets_at : null);
}
