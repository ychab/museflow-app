import { type ComponentProps, useId } from "react";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../i18n/useLanguage.ts";
import { formatDate } from "../lib/format.ts";
import { buttonStyle } from "./buttonStyle.ts";

type Props = Omit<ComponentProps<"button">, "disabled" | "className"> & {
  kind: Parameters<typeof buttonStyle>[0];
  isPending: boolean;
  /** It cannot be pressed for another reason than the wait: say which, next to it. */
  isBlocked?: boolean;
  className?: string;
};

/** A button whose action takes a call: while it waits, it cannot be pressed again, and says so. */
export function PendingButton({ kind, isPending, isBlocked, className = "", children, ...button }: Props) {
  const { t } = useTranslation();

  return (
    <button type="button" {...button} disabled={isPending || isBlocked} className={`${buttonStyle(kind)} ${className}`}>
      {/* The same element before and during the wait: a screen reader only announces what changes inside it. */}
      <span aria-live="polite">{isPending ? t("pending") : children}</span>
    </button>
  );
}

type PaidProps = Omit<Props, "isBlocked"> & {
  /** When the used up budget starts again (a date of the API), or null while some is left. */
  renewsAt: string | null;
};

/**
 * The button of an action the AI is paid for: it says so, and a used up budget leaves it in sight, disabled, with the
 * reason and the renewal day under it (ADR 0015).
 */
export function PaidButton({ renewsAt, children, ...button }: PaidProps) {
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
          <span className="text-sm font-normal">{t("budget.paid")}</span>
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
