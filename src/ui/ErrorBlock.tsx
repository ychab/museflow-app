import { useTranslation } from "react-i18next";

import { errorKey } from "../i18n/errorKey.ts";
import type { Failure } from "../lib/failure.ts";

type Props = {
  failure: Failure;
  /** What did not work, above the reason, when the screen alone does not say it. */
  title?: string | undefined;
};

/** An action that failed: what happened, then what to do (ADR 0015). It stays until the user acts again. */
export function ErrorBlock({ failure, title }: Props) {
  const { t } = useTranslation();

  return (
    <div role="alert" className="flex flex-col gap-1 rounded-3xl border border-alert bg-alert/15 px-5 py-4">
      {title && <p className="font-semibold">{title}</p>}
      <p className={title ? undefined : "font-semibold"}>{t(errorKey(failure.code))}</p>
      {failure.waitSeconds !== null && <p>{t("error.wait", { count: Math.ceil(failure.waitSeconds / 60) })}</p>}
    </div>
  );
}
