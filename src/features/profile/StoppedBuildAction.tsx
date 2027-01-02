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
  /** The budget was read and some is left. */
  isBudgetLeft: boolean;
};

/** Why a build stopped, and how to go on: on Discover as on the profile. */
export function StoppedBuildAction({ title, isPaused, code, retryAt, renewsAt, isBudgetLeft }: Props) {
  const { t } = useTranslation();
  const { build, isPending, failure } = useBuildProfile(renewsAt);
  // The date passed while the screen stays open is not seen: the button comes on the next visit.
  const [openedAt] = useState(() => Date.now());

  // One block: a new refusal takes the place of why the build stopped.
  const shown = failure ?? { code, waitSeconds: null, fields: [] };
  // While the budget is used up, the button says so.
  const isSaidByButton = renewsAt !== null && shown.code === "llm_budget_exceeded";
  const hasStartedAgain = !failure && code === "llm_budget_exceeded" && isBudgetLeft;
  // For a used up budget, the budget as it is read says more than the date of the job: it may have been raised.
  const isBudgetRead = renewsAt !== null || isBudgetLeft;
  const isTooEarly =
    (code !== "llm_budget_exceeded" || !isBudgetRead) && retryAt !== null && Date.parse(retryAt) > openedAt;

  function action() {
    if (shown.code === "taste_no_seed") {
      return (
        <Link to="/import" className={buttonStyle("main")}>
          {t("history.import")}
        </Link>
      );
    }
    // Sent again, the same title would be refused again, and only the form takes another.
    if (RENAMED.has(shown.code ?? "")) {
      return (
        <Link to="/profile/build" className={buttonStyle("main")}>
          {t("build.rename")}
        </Link>
      );
    }
    if (isTooEarly) return <RetryDate date={retryAt} text="build.retryAt" />;
    return (
      <PaidButton kind="main" isLarge renewsAt={renewsAt} isPending={isPending} onClick={() => build(title)}>
        {t(isPaused ? "build.resume" : "build.startAgain")}
      </PaidButton>
    );
  }

  return (
    <div className="flex flex-col gap-3 md:w-full md:max-w-md md:self-center">
      {hasStartedAgain ? (
        <p className="text-center text-pretty text-soft">{t("build.budgetRenewed")}</p>
      ) : (
        !isSaidByButton && <ErrorBlock failure={shown} />
      )}
      {action()}
    </div>
  );
}
