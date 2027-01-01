import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { StoppedBuild } from "../../api/profiles.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { PaidButton } from "../../ui/PaidButton.tsx";
import { RetryDate } from "../../ui/RetryDate.tsx";
import { useBuildProfile } from "./data/useBuildProfile.ts";

const RENAMED = new Set(["taste_profile_already_exists", "taste_profile_rated_only_mismatch"]);

type Props = StoppedBuild & {
  /** When the used up budget starts again, or null while some is left. */
  renewsAt: string | null;
};

/** Why a build stopped, and how to go on: on Discover as on the profile. */
export function StoppedBuildAction({ title, isPaused, code, retryAt, renewsAt }: Props) {
  const { t } = useTranslation();
  const { build, isPending, failure } = useBuildProfile(renewsAt);
  // The date passed while the screen stays open is not seen: the button comes on the next visit.
  const [openedAt] = useState(() => Date.now());

  // For a used up budget, the button says until when, and comes back if the budget is raised.
  const isTooEarly = code !== "llm_budget_exceeded" && retryAt !== null && Date.parse(retryAt) > openedAt;
  // One block: a new refusal takes the place of why the build stopped.
  const shown = failure ?? { code, waitSeconds: null, fields: [] };
  const isBudget = shown.code === "llm_budget_exceeded";

  return (
    <div className="flex flex-col gap-3 md:w-full md:max-w-md md:self-center">
      {!isBudget ? (
        <ErrorBlock failure={shown} />
      ) : (
        // While it is used up, the button says so. Once it has started again, that it had run out.
        renewsAt === null && <p className="text-center text-pretty text-soft">{t("build.budgetRenewed")}</p>
      )}
      {/* These ask for another name, and only the form takes one. */}
      {RENAMED.has(shown.code ?? "") && (
        <Link to="/profile/build" className={buttonStyle("ghost")}>
          {t("build.rename")}
        </Link>
      )}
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
