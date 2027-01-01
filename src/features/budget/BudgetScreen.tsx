import { Link } from "@tanstack/react-router";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import type { LLMBudgetResponse } from "../../api/generated/museflow.schemas.ts";
import { useLanguage } from "../../i18n/useLanguage.ts";
import { formatDate, formatShare } from "../../lib/format.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { Bar, Dot } from "./Bar.tsx";
import { useBudget } from "./data/useBudget.ts";

const USES = ["profile", "playlist", "tracks"] as const;

function Gauge({ period, used_share, resets_at }: LLMBudgetResponse) {
  const { t } = useTranslation();
  const language = useLanguage();
  const label = useId();
  const used = t(`budget.gauge.${period}`, { share: formatShare(used_share, language) });
  const date = formatDate(resets_at, language, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="flex flex-col gap-2.5 rounded-3xl border border-line bg-card px-4.5 py-4">
      <p id={label} className="flex items-center gap-2 font-semibold">
        <Dot share={used_share} />
        {used}
      </p>
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- each browser draws `<meter>` its own way, with its own colours
        role="meter"
        aria-labelledby={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.floor(used_share * 100)}
        aria-valuetext={used}
      >
        <Bar share={used_share} className="h-1.5" />
      </div>
      {used_share >= 1 && <p className="font-semibold">{t("budget.usedUp")}</p>}
      <p className="text-sm text-soft">
        {t(`budget.restarts.${period}`, { date, weekday: formatDate(resets_at, language, { weekday: "long" }) })}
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
      {failure ? (
        <>
          <ErrorBlock failure={failure} />
          <button type="button" onClick={() => void retry()} className={buttonStyle("main")}>
            {t("error.retry")}
          </button>
        </>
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
