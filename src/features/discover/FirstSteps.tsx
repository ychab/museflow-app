import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "../../ui/buttonStyle.ts";

const STEPS = ["history", "profile", "playlist"] as const;

const NUMBER = "flex size-8 shrink-0 items-center justify-center rounded-full text-sm md:size-9 md:text-base";

/** The way to the first playlist, and where the user is on it. */
export function FirstSteps() {
  const { t } = useTranslation();
  // The only one a user can be at, until Discover follows the import.
  const next: (typeof STEPS)[number] = "history";

  return (
    <div className="flex flex-1 flex-col gap-6 md:justify-center md:gap-8">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-2xl font-extrabold text-balance md:text-4xl">{t("discover.start.title")}</h2>
        <p className="text-pretty text-soft">{t("discover.start.intro")}</p>
      </div>
      {/* One card on a phone, one for each step on a desktop. */}
      {/* An empty marker, not none: Safari stops announcing as a list one without a marker. */}
      <ol className="list-[''] flex flex-col gap-1 rounded-3xl border border-line bg-card px-4.5 py-4 md:grid md:grid-cols-3 md:gap-4 md:border-0 md:bg-transparent md:p-0">
        {STEPS.map((step, index) => (
          <li
            key={step}
            aria-current={step === next ? "step" : undefined}
            className="group flex min-h-14 items-center gap-3.5 md:flex-col md:items-start md:rounded-3xl md:border md:border-line md:p-5.5 md:aria-[current=step]:border-edge md:aria-[current=step]:bg-card"
          >
            <span
              className={`${NUMBER} border border-edge text-soft group-aria-[current=step]:border-ink group-aria-[current=step]:bg-ink group-aria-[current=step]:font-extrabold group-aria-[current=step]:text-ground`}
            >
              {index + 1}
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="font-semibold text-soft group-aria-[current=step]:text-ink md:text-lg">
                {t(`discover.start.${step}.title`)}
              </p>
              <p className="text-sm text-soft">{t(`discover.start.${step}.text`)}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-auto flex flex-col gap-3 md:mt-0 md:flex-row md:justify-center">
        <Link to="/import" className={`${buttonStyle("main")} md:w-auto md:px-7`}>
          {t("discover.start.haveFile")}
        </Link>
        <Link to="/import/request" className={`${buttonStyle("ghost")} md:w-auto md:px-7`}>
          {t("discover.start.howTo")}
        </Link>
      </div>
    </div>
  );
}
