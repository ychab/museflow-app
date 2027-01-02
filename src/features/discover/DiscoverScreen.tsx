import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import type { PlaylistDiscoveryCreateJobResponse } from "../../api/generated/museflow.schemas.ts";
import type { StoppedBuild } from "../../api/profiles.ts";

import { Heading } from "../../ui/Heading.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useFirstSteps } from "./data/useFirstSteps.ts";
import { FirstSteps } from "./FirstSteps.tsx";

type Props = {
  /** Why a playlist was not made, and how to ask again. */
  failedPlaylist: (job: PlaylistDiscoveryCreateJobResponse) => ReactNode;
  /** How to go on with a build that stopped. */
  stoppedAction: (build: StoppedBuild) => ReactNode;
};

export function DiscoverScreen({ failedPlaylist, stoppedAction }: Props) {
  const { t } = useTranslation();
  const { job, build, playlist, hasHistory, isReady, failure, retry } = useFirstSteps();

  return (
    <Screen isWide>
      <Heading title={t("discover.title")} isEntry />
      {/* A later reading that fails leaves what is already there. */}
      {isReady && build ? (
        <FirstSteps
          job={job}
          build={build}
          playlist={playlist}
          hasHistory={hasHistory}
          failedPlaylist={failedPlaylist}
          stoppedAction={stoppedAction}
        />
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
