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
import { useProfile } from "./data/useProfile.ts";
import { useProfileBuild } from "./data/useProfileBuild.ts";
import { Portrait } from "./Portrait.tsx";

type Props = {
  /** How to go on with a build that stopped. */
  stoppedAction: (build: StoppedBuild) => ReactNode;
};

export function ProfileScreen({ stoppedAction }: Props) {
  const { t } = useTranslation();

  const profileBuild = useProfileBuild();

  return (
    // A portrait is long: a page to read.
    <Screen isReading={profileBuild.build?.state === "ready"}>
      <Heading title={t("profile.title")} isEntry />
      <Content {...profileBuild} stoppedAction={stoppedAction} />
    </Screen>
  );
}

function Content({ build, hasHistory, failure, retry, stoppedAction }: Props & ReturnType<typeof useProfileBuild>) {
  const { t } = useTranslation();
  const portrait = useProfile(build?.state === "ready" ? build.name : undefined);
  // The title of a ready profile comes with its portrait, which is read after the end of the build.
  const title = useFocusAfterStop(build?.state === "ready" && !portrait.profile ? "reading" : build?.state);
  // An end is announced only to who saw the build under way: the others read it as they read the screen.
  const [hasRun, setHasRun] = useState(false);
  if (build?.state === "running" && !hasRun) setHasRun(true);

  // A later reading that fails leaves what is already there.
  if (!build) {
    return failure ? <LoadError failure={failure} retry={retry} /> : <Loading />;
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
        portrait.profile ? (
          <Portrait profile={portrait.profile} title={title} />
        ) : portrait.failure ? (
          <LoadError failure={portrait.failure} retry={portrait.retry} />
        ) : (
          <Loading />
        )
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

function Loading() {
  const { t } = useTranslation();

  return <output aria-label={t("loading")} className="block h-52 rounded-3xl bg-line" />;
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
