import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import type { LLMBudgetResponse } from "../../api/generated/museflow.schemas.ts";
import { useLanguage } from "../../i18n/useLanguage.ts";
import { formatDate, formatShare } from "../../lib/format.ts";
import { Heading } from "../../ui/Heading.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { Bar, Dot } from "./Bar.tsx";
import { isUsedUp, useBudget } from "./data/useBudget.ts";

const USES = ["profile", "playlist", "tracks"] as const;

function Gauge({ period, used_share, resets_at }: LLMBudgetResponse) {
  const { t } = useTranslation();
  const language = useLanguage();
  const used = t(`budget.gauge.${period}`, { share: formatShare(used_share, language) });
  // Apart, for each language to place the time: Spanish does not take it as Intl joins it.
  const date = formatDate(resets_at, language, { weekday: "long", day: "numeric", month: "long" });
  const time = formatDate(resets_at, language, { hour: "numeric", minute: "2-digit" });

  return (
    <div className="flex flex-col gap-2.5 rounded-3xl border border-line bg-card px-4.5 py-4">
      <p className="flex items-center gap-2 font-semibold">
        <Dot share={used_share} />
        {used}
      </p>
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- each browser draws `<meter>` its own way, with its own colours
        role="meter"
        // Not the sentence above, which is its value: a screen reader would say it twice over.
        aria-label={t(`budget.meter.${period}`)}
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={used_share}
        aria-valuetext={used}
      >
        <Bar share={used_share} className="h-1.5" />
      </div>
      {isUsedUp(used_share) && <p className="font-semibold">{t("budget.usedUp")}</p>}
      <p className="text-sm text-soft">
        {t(`budget.restarts.${period}`, { date, time, weekday: formatDate(resets_at, language, { weekday: "long" }) })}
      </p>
    </div>
  );
}

/** What the AI budget is, how much of each capped period is used, and when it starts again. */
export function BudgetScreen() {
  const { t } = useTranslation();
  const { periods, failure, retry } = useBudget();

  return (
    <Screen back={<Link to="/account">{t("account.title")}</Link>}>
      <Heading title={t("budget.title")}>
        <p>{t("budget.intro")}</p>
      </Heading>
      {/* A later reading that fails leaves the gauges already there. */}
      {failure && !periods ? (
        <LoadError failure={failure} retry={retry} />
      ) : (
        <>
          {!periods && <output aria-label={t("loading")} className="block h-28 rounded-3xl bg-line" />}
          {periods?.length === 0 && <p className="text-center font-semibold">{t("budget.none")}</p>}
          {periods?.map((budget) => (
            <Gauge key={budget.period} {...budget} />
          ))}
        </>
      )}
      <section className="flex flex-col gap-1.5">
        <h2 className="text-lg font-extrabold">{t("budget.uses.title")}</h2>
        <ul>
          {USES.map((use) => (
            <li key={use} className="flex min-h-11 items-center justify-between gap-3 border-t border-line">
              <span>{t(`budget.uses.${use}.name`)}</span>
              <span className="text-right text-soft">{t(`budget.uses.${use}.cost`)}</span>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-sm text-pretty text-soft">{t("budget.note")}</p>
      {(["free", "out"] as const).map((part) => (
        <section key={part} className="flex flex-col gap-1.5">
          <h2 className="text-lg font-extrabold">{t(`budget.${part}.title`)}</h2>
          <p className="text-pretty text-soft">{t(`budget.${part}.text`)}</p>
        </section>
      ))}
    </Screen>
  );
}
