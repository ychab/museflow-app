import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { formatDate, formatShare } from "../../lib/format.ts";
import { Bar, Dot } from "./Bar.tsx";
import { useBudget } from "./data/useBudget.ts";

/** The budget in the column of a desktop, under the entries. */
export function BudgetCard() {
  const { t } = useTranslation();
  const language = useLanguage();
  const { mostUsed } = useBudget();

  if (!mostUsed) return null;

  return (
    <Link to="/budget" className="mt-6 hidden flex-col gap-2.5 rounded-2xl border border-line p-3.5 md:flex">
      <span className="flex items-center gap-2 text-sm font-semibold">
        <Dot share={mostUsed.used_share} />
        {t("budget.card", { share: formatShare(mostUsed.used_share, language) })}
      </span>
      <Bar share={mostUsed.used_share} className="h-1.5" />
      <span className="text-sm text-soft">
        {t("budget.renews", { day: formatDate(mostUsed.resets_at, language, { weekday: "long" }) })}
      </span>
    </Link>
  );
}
