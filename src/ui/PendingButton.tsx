import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "./buttonStyle.ts";

type Props = Omit<ComponentProps<"button">, "disabled" | "className"> & {
  kind: Parameters<typeof buttonStyle>[0];
  isPending: boolean;
  className?: string;
};

/** A button whose action takes a call: while it waits, it cannot be pressed again, and says so. */
export function PendingButton({ kind, isPending, className = "", children, ...button }: Props) {
  const { t } = useTranslation();

  return (
    <button type="button" {...button} disabled={isPending} className={`${buttonStyle(kind)} ${className}`}>
      {/* The same element before and during the wait: a screen reader only announces what changes inside it. */}
      <span aria-live="polite">{isPending ? t("pending") : children}</span>
    </button>
  );
}
