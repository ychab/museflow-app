import { createContext, type ReactNode } from "react";

/**
 * The budget's pill, which the frame hands down to the screens: it sits on the row of their title or of their back link,
 * and `ui/` places it there without reading the budget.
 */
export const BudgetPillSlot = createContext<ReactNode>(null);
