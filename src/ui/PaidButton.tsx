import { useId } from "react";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../i18n/useLanguage.ts";
import { formatDate } from "../lib/format.ts";
import { PendingButton, type PendingButtonProps } from "./PendingButton.tsx";

type Props = Omit<PendingButtonProps, "isBlocked"> & {
  /** When the used up budget starts again (a date of the API), or null while some is left. */
  renewsAt: string | null;
  /** An action that takes a larger share of the budget than the others: the button says it. */
  isLarge?: boolean;
};

/**
 * The button of an action the AI is paid for: it says so, and a used up budget leaves it in sight, disabled, with the
 * reason and the renewal day under it (ADR 0015).
 */
export function PaidButton({ renewsAt, isLarge, children, ...button }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  const reason = useId();
  const day =
    renewsAt === null ? null : formatDate(renewsAt, language, { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="flex flex-col gap-2">
      <PendingButton {...button} isBlocked={day !== null} aria-describedby={day === null ? undefined : reason}>
        <span className="flex flex-col py-1.5">
          {children}
          <span className="text-sm font-normal">{t(isLarge ? "budget.paidLarge" : "budget.paid")}</span>
        </span>
      </PendingButton>
      {day !== null && (
        <p id={reason} className="text-center text-sm text-soft">
          {t("budget.blocked", { day })}
        </p>
      )}
    </div>
  );
}
