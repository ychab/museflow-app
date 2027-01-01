import { useTranslation } from "react-i18next";

import { ProgressBar } from "./ProgressBar.tsx";

/** What is read of the job that builds a profile. */
type Job = {
  status: string;
  progress: { step: string; done: number | null; total: number | null } | null;
};

/** The eras the AI has read, or null when the build is not reading them. */
function erasOf({ progress }: Job) {
  if (progress?.step !== "taste_periods" || !progress.total) return null;
  return { done: progress.done ?? 0, total: progress.total };
}

/** The step a build is at, in words. One the app does not know is still a build under way. */
export function useBuildWords(job: Job) {
  const { t } = useTranslation();
  const eras = erasOf(job);

  if (job.status === "pending") return t("build.step.waiting");
  // The era being read, not the count of those already read.
  if (eras) return t("build.step.era", { era: Math.min(eras.done + 1, eras.total), total: eras.total });
  if (job.progress?.step === "taste_reflect") return t("build.step.reflect");
  return t("build.step.unknown");
}

/** How far the build is: never a time left (ADR 0015). */
export function BuildBar({ job }: { job: Job }) {
  const { t } = useTranslation();
  const eras = erasOf(job);

  return <ProgressBar label={t("discover.start.profile.title")} share={eras ? eras.done / eras.total : null} />;
}
