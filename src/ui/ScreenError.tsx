import type { ErrorComponentProps } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { isDownloadFailure } from "../lib/downloadFailure.ts";
import { buttonStyle } from "./buttonStyle.ts";
import { Heading } from "./Heading.tsx";
import { Screen } from "./Screen.tsx";

// The whole page is loaded again: a browser may keep a failed download as failed, and a new version of the app has other
// files. Not without a network: the browser's own error page would replace the app. A host out of reach with a network
// still does that, a risk accepted: to ask it first, the security policy would have to let the app call its own origin.
function retry() {
  if (navigator.onLine) location.reload();
}

/** A screen that cannot load says so in the place of its content (ADR 0015), and so does one that breaks. */
export function ScreenError({ error }: ErrorComponentProps) {
  const { t } = useTranslation();
  const notDownloaded = isDownloadFailure(error);

  return (
    <Screen>
      <Heading title={t(notDownloaded ? "screenError.title" : "screenError.brokenTitle")}>
        <p>{t(notDownloaded ? "screenError.text" : "error.code.unknown")}</p>
      </Heading>
      <button type="button" onClick={retry} className={buttonStyle("main")}>
        {t("error.retry")}
      </button>
    </Screen>
  );
}
