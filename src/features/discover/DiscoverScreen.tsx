import { useTranslation } from "react-i18next";

import { Heading } from "../../ui/Heading.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useFirstSteps } from "./data/useFirstSteps.ts";
import { FirstSteps } from "./FirstSteps.tsx";

export function DiscoverScreen() {
  const { t } = useTranslation();
  const { job, hasHistory, isReady, failure, retry } = useFirstSteps();

  return (
    <Screen isWide>
      <Heading title={t("discover.title")} isEntry />
      {/* A later reading that fails leaves what is already there. */}
      {isReady ? (
        <FirstSteps job={job} hasHistory={hasHistory} />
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
