import { useTranslation } from "react-i18next";

import { Heading } from "../../ui/Heading.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useHistory } from "./data/useHistory.ts";
import { useImportJob } from "./data/useImportJob.ts";
import { FirstSteps } from "./FirstSteps.tsx";

export function DiscoverScreen() {
  const { t } = useTranslation();
  const history = useHistory();
  const imported = useImportJob();

  // A finished import says so before the tracks are read again.
  const hasHistory = history.hasHistory || (imported.job?.result?.unique_track_ids ?? 0) > 0;
  // Without the jobs, a history is enough: only a user with none may have an import to follow.
  const isReady = history.hasHistory !== undefined && (imported.isRead || (imported.failure && hasHistory));
  const failure = history.failure ?? (history.hasHistory === false ? imported.failure : null);

  function retry() {
    void history.retry();
    void imported.retry();
  }

  return (
    <Screen isWide>
      <Heading title={t("discover.title")} isEntry />
      {/* A later reading that fails leaves what is already there. */}
      {isReady ? (
        <FirstSteps job={imported.job} hasHistory={hasHistory} />
      ) : (
        // As tall as what replaces it, so that the title does not move on a desktop.
        <div className="flex flex-1 flex-col md:justify-center">
          {failure ? (
            <LoadError failure={failure} retry={retry} />
          ) : (
            <output aria-label={t("loading")} className="block h-52 rounded-3xl bg-line" />
          )}
        </div>
      )}
    </Screen>
  );
}
