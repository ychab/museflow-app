import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { StoppedBuild } from "../../api/profiles.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { PaidButton } from "../../ui/PaidButton.tsx";
import { RetryDate } from "../../ui/RetryDate.tsx";
import { useBuildProfile } from "./data/useBuildProfile.ts";

type Props = StoppedBuild & {
  /** When the used up budget starts again, or null while some is left. */
  renewsAt: string | null;
};

/** Why a build stopped, and how to go on: on Discover as on the profile. */
export function StoppedBuildAction({ title, isPaused, code, retryAt, renewsAt }: Props) {
  const { t } = useTranslation();
  const { build, isPending, failure } = useBuildProfile();
  // The date passed while the screen stays open is not seen: the button comes on the next visit.
  const [openedAt] = useState(() => Date.now());

  // For a used up budget, the button says until when, and comes back if the budget is raised.
  const isTooEarly = code !== "llm_budget_exceeded" && retryAt !== null && Date.parse(retryAt) > openedAt;
  const isSaid = renewsAt !== null && failure?.code === "llm_budget_exceeded";

  return (
    <div className="flex flex-col gap-3 md:w-full md:max-w-md md:self-center">
      <ErrorBlock failure={{ code, waitSeconds: null, fields: [] }} />
      {failure && !isSaid && <ErrorBlock failure={failure} />}
      {code === "taste_no_seed" ? (
        <Link to="/import" className={buttonStyle("main")}>
          {t("history.import")}
        </Link>
      ) : isTooEarly ? (
        <RetryDate date={retryAt} text="build.retryAt" />
      ) : (
        <PaidButton kind="main" isLarge renewsAt={renewsAt} isPending={isPending} onClick={() => build(title)}>
          {t(isPaused ? "build.resume" : "build.startAgain")}
        </PaidButton>
      )}
    </div>
  );
}
