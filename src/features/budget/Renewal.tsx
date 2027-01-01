import type { ReactNode } from "react";

import { isUsedUp, useBudget } from "./data/useBudget.ts";

type Props = {
  /**
   * `renewsAt`: when the used up budget starts again, or null. `isLeft`: the budget was read and some is left, which a
   * null `renewsAt` alone does not say.
   */
  children: (renewsAt: string | null, isLeft: boolean) => ReactNode;
};

/** Hands to a paid action where the budget stands. */
export function Renewal({ children }: Props) {
  const { periods, mostUsed } = useBudget();
  const renewsAt = mostUsed && isUsedUp(mostUsed.used_share) ? mostUsed.resets_at : null;

  return children(renewsAt, periods !== undefined && renewsAt === null);
}
