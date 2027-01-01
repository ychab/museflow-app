import { useTranslation } from "react-i18next";

import { Heading } from "../../ui/Heading.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useHistory } from "./data/useHistory.ts";
import { FirstSteps } from "./FirstSteps.tsx";

export function DiscoverScreen() {
  const { t } = useTranslation();
  const { hasHistory, failure, retry } = useHistory();

  return (
    <Screen isWide>
      <Heading title={t("discover.title")} isEntry />
      {/* A later reading that fails leaves what is already there. */}
      {failure && hasHistory === undefined ? (
        <LoadError failure={failure} retry={retry} />
      ) : (
        <>
          {hasHistory === undefined && <output aria-label={t("loading")} className="block h-52 rounded-3xl bg-line" />}
          {hasHistory === false && <FirstSteps />}
          {hasHistory && (
            <p className="flex flex-1 items-center justify-center text-center text-xl text-balance">
              {t("shell.tagline")}
            </p>
          )}
        </>
      )}
    </Screen>
  );
}
