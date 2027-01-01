import { useTranslation } from "react-i18next";

import type { BuildStep } from "../lib/buildStep.ts";
import { ProgressBar } from "./ProgressBar.tsx";

/** The step a build is at, in words. */
export function useBuildWords(step: BuildStep) {
  const { t } = useTranslation();

  // The era being read, not the count of those already read.
  if (step.name === "eras") return t("build.step.era", { era: Math.min(step.done + 1, step.total), total: step.total });
  return t(`build.step.${step.name}`);
}

/** How far the build is: never a time left (ADR 0015). */
export function BuildBar({ step }: { step: BuildStep }) {
  const { t } = useTranslation();

  return (
    <ProgressBar
      label={t("discover.start.profile.title")}
      share={step.name === "eras" ? step.done / step.total : null}
    />
  );
}
