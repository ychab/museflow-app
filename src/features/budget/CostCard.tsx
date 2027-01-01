import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { formatDate, formatShare } from "../../lib/format.ts";
import { Bar } from "./Bar.tsx";
import { useBudget } from "./data/useBudget.ts";

/** What is used of the budget, before the most expensive action of the app. Nothing when nothing is capped. */
export function CostCard() {
  const { t } = useTranslation();
  const language = useLanguage();
  const { mostUsed } = useBudget();

  if (!mostUsed) return null;

  return (
    <div className="flex flex-col gap-2.5 rounded-3xl border border-line bg-card px-4.5 py-4">
      <p className="font-semibold">
        {t(`budget.gauge.${mostUsed.period}`, { share: formatShare(mostUsed.used_share, language) })}
      </p>
      <Bar share={mostUsed.used_share} className="h-1.5" />
      <p className="text-sm text-pretty text-soft">
        {t("budget.cost", { day: formatDate(mostUsed.resets_at, language, { weekday: "long" }) })}
      </p>
      <Link to="/budget" className="flex min-h-11 items-center self-start font-semibold underline underline-offset-4">
        {t("budget.how")}
      </Link>
    </div>
  );
}
