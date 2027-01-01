import { Link, useLocation } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { formatShare } from "../../lib/format.ts";
import { Bar, Dot } from "./Bar.tsx";
import { useBudget } from "./data/useBudget.ts";

/** The budget at the top right of a phone's screen. It shows nothing when nothing is capped, nor when it cannot be read. */
export function BudgetPill() {
  const { t } = useTranslation();
  const language = useLanguage();
  const pathname = useLocation({ select: (location) => location.pathname });
  const { mostUsed } = useBudget();

  // The budget's own screen says it all.
  if (!mostUsed || pathname === "/budget") return null;

  const share = formatShare(mostUsed.used_share, language);

  return (
    <Link
      to="/budget"
      aria-label={t(`budget.pill.${mostUsed.period}`, { share })}
      className="flex h-11 shrink-0 flex-col justify-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-sm font-normal md:hidden"
    >
      <span className="flex items-center gap-2">
        <Dot share={mostUsed.used_share} />
        {t("budget.pill.short", { share })}
      </span>
      <Bar share={mostUsed.used_share} className="h-1 w-18" />
    </Link>
  );
}
