import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import type { TasteBuildJobResponse } from "../../api/generated/museflow.schemas.ts";
import type { StoppedBuild } from "../../api/profiles.ts";
import { BuildBar, useBuildWords } from "../../ui/BuildProgress.tsx";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { EmptyState } from "../../ui/EmptyState.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { ProfileIcon } from "../../ui/icons.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useProfileBuild } from "./data/useProfileBuild.ts";

type Props = {
  /** How to go on with a build that stopped. */
  stoppedAction: (build: StoppedBuild) => ReactNode;
};

export function ProfileScreen({ stoppedAction }: Props) {
  const { t } = useTranslation();

  return (
    <Screen>
      <Heading title={t("profile.title")} isEntry />
      <Content stoppedAction={stoppedAction} />
    </Screen>
  );
}

function Content({ stoppedAction }: Props) {
  const { t } = useTranslation();
  const { build, hasHistory, failure, retry } = useProfileBuild();

  // A later reading that fails leaves what is already there.
  if (!build) {
    return failure ? (
      <LoadError failure={failure} retry={retry} />
    ) : (
      <output aria-label={t("loading")} className="block h-52 rounded-3xl bg-line" />
    );
  }

  if (build.state === "running") return <Running job={build.job} />;

  if (build.state === "stopped") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-6">
        <h2 className="text-center text-2xl font-extrabold text-balance">
          {t(build.isPaused ? "build.paused" : "build.failed")}
        </h2>
        {stoppedAction(build)}
      </div>
    );
  }

  if (build.state === "ready") {
    return (
      <div className="flex flex-1 flex-col justify-center gap-2 text-center">
        <h2 className="text-2xl font-extrabold text-balance">{t("build.ready")}</h2>
        <p className="text-soft wrap-anywhere">{build.title}</p>
      </div>
    );
  }

  return (
    <EmptyState
      icon={<ProfileIcon />}
      title={t("profile.empty.title")}
      text={t(hasHistory ? "profile.empty.notBuilt" : "profile.empty.text")}
    >
      <Link to={hasHistory ? "/profile/build" : "/import"} className={buttonStyle("main")}>
        {t(hasHistory ? "build.mine" : "history.import")}
      </Link>
    </EmptyState>
  );
}

function Running({ job }: { job: TasteBuildJobResponse }) {
  const { t } = useTranslation();
  const words = useBuildWords(job);

  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div className="flex size-18 items-center justify-center self-center rounded-full bg-line [&>svg]:size-8">
        <ProfileIcon />
      </div>
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-2xl font-extrabold text-balance">{t("build.running.title")}</h2>
        <p className="text-pretty text-soft">{t("build.running.intro")}</p>
      </div>
      <div className="flex flex-col gap-2.5 text-center">
        <BuildBar job={job} />
        {/* Announced at each era: there are few. */}
        <output className="font-semibold">{words}</output>
      </div>
    </div>
  );
}
