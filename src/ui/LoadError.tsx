import { useTranslation } from "react-i18next";

import type { Failure } from "../lib/failure.ts";
import { buttonStyle } from "./buttonStyle.ts";
import { ErrorBlock } from "./ErrorBlock.tsx";

type Props = { failure: Failure; retry: () => unknown };

/** What a screen shows in place of what it could not read (ADR 0015): why, and a button to ask again. */
export function LoadError({ failure, retry }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <ErrorBlock failure={failure} />
      <button type="button" onClick={() => void retry()} className={buttonStyle("main")}>
        {t("error.retry")}
      </button>
    </>
  );
}
