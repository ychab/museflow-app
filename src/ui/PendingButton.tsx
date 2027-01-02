import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "./buttonStyle.ts";

export type PendingButtonProps = Omit<ComponentProps<"button">, "disabled" | "className"> & {
  kind: Parameters<typeof buttonStyle>[0];
  isPending: boolean;
  /** It cannot be pressed for another reason than the wait: say which, next to it. */
  isBlocked?: boolean;
  className?: string;
};

/** A button whose action takes a call: while it waits, it cannot be pressed again, and says so. */
export function PendingButton({ kind, isPending, isBlocked, className = "", children, ...button }: PendingButtonProps) {
  const { t } = useTranslation();

  return (
    <button type="button" {...button} disabled={isPending || isBlocked} className={`${buttonStyle(kind)} ${className}`}>
      {/* The same element before and during the wait: a screen reader only announces what changes inside it. */}
      <span aria-live="polite">{isPending ? t("pending") : children}</span>
    </button>
  );
}
