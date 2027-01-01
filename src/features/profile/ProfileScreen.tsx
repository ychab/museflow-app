import { Link } from "@tanstack/react-router";
import { type ReactNode, type Ref, useState } from "react";
import { useTranslation } from "react-i18next";

import type { StoppedBuild } from "../../api/profiles.ts";
import type { BuildStep } from "../../lib/buildStep.ts";
import { BuildBar, useBuildWords } from "../../ui/BuildProgress.tsx";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { EmptyState } from "../../ui/EmptyState.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { ProfileIcon } from "../../ui/icons.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useFocusAfterStop } from "../../ui/useFocusAfterStop.ts";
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
  const title = useFocusAfterStop(build?.state === "stopped");
  // An end is announced only to who saw the build under way: the others read it as they read the screen.
  const [hasRun, setHasRun] = useState(false);
  if (build?.state === "running" && !hasRun) setHasRun(true);

  // A later reading that fails leaves what is already there.
  if (!build) {
    return failure ? (
      <LoadError failure={failure} retry={retry} />
    ) : (
      <output aria-label={t("loading")} className="block h-52 rounded-3xl bg-line" />
    );
  }

  const ended =
    build.state === "ready"
      ? t("build.ready")
      : build.state === "stopped"
        ? t(build.isPaused ? "build.paused" : "build.failed")
        : null;

  return (
    <>
      {/* The steps and the end, for a screen reader. Always there: it only announces what changes inside it. */}
      <output className="sr-only">
        {build.state === "running" ? <BuildAnnouncement step={build.step} /> : hasRun && ended}
      </output>
      {build.state === "running" ? (
        <Running step={build.step} title={title} />
      ) : build.state === "stopped" ? (
        <div className="flex flex-1 flex-col justify-center gap-6">
          <h2 ref={title} tabIndex={-1} className="text-center text-2xl font-extrabold text-balance outline-none">
            {ended}
          </h2>
          {stoppedAction(build)}
        </div>
      ) : build.state === "ready" ? (
        <div className="flex flex-1 flex-col justify-center gap-2 text-center">
          <h2 ref={title} tabIndex={-1} className="text-2xl font-extrabold text-balance outline-none">
            {ended}
          </h2>
          <p className="text-soft wrap-anywhere">{build.title}</p>
        </div>
      ) : (
        <EmptyState
          icon={<ProfileIcon />}
          title={t("profile.empty.title")}
          text={t(hasHistory ? "profile.empty.notBuilt" : "profile.empty.text")}
        >
          <Link to={hasHistory ? "/profile/build" : "/import"} className={buttonStyle("main")}>
            {t(hasHistory ? "build.mine" : "history.import")}
          </Link>
        </EmptyState>
      )}
    </>
  );
}

function BuildAnnouncement({ step }: { step: BuildStep }) {
  return useBuildWords(step);
}

function Running({ step, title }: { step: BuildStep; title: Ref<HTMLHeadingElement> }) {
  const { t } = useTranslation();
  const words = useBuildWords(step);

  return (
    <div className="flex flex-1 flex-col justify-center gap-6">
      <div className="flex size-18 items-center justify-center self-center rounded-full bg-line [&>svg]:size-8">
        <ProfileIcon />
      </div>
      <div className="flex flex-col gap-2 text-center">
        <h2 ref={title} tabIndex={-1} className="text-2xl font-extrabold text-balance outline-none">
          {t("build.running.title")}
        </h2>
        <p className="text-pretty text-soft">{t("build.running.intro")}</p>
      </div>
      <div className="flex flex-col gap-2.5 text-center">
        <BuildBar step={step} />
        <p className="font-semibold">{words}</p>
      </div>
    </div>
  );
}
