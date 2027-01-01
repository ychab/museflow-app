import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { TrackHistoryImportJobResponse } from "../../api/generated/museflow.schemas.ts";
import { useLanguage } from "../../i18n/useLanguage.ts";
import { formatDate, formatDaysAgo, formatShare } from "../../lib/format.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { CheckIcon } from "../../ui/icons.tsx";
import { ProgressBar } from "../../ui/ProgressBar.tsx";

const STEPS = ["history", "profile", "playlist"] as const;

const NUMBER = "flex size-8 shrink-0 items-center justify-center rounded-full text-sm md:size-9 md:text-base";

type Job = TrackHistoryImportJobResponse;

type Props = {
  /** The latest import, if the API still has one. */
  job: Job | undefined;
  hasHistory: boolean;
};

/** The way to the first playlist, where the user is on it, and how the import of their history goes. */
export function FirstSteps({ job, hasHistory }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  const running = job?.status === "pending" || job?.status === "running" ? job : null;
  const failed = job?.status === "failed" ? job : null;
  const isImported = !running && !failed && hasHistory;
  const next: (typeof STEPS)[number] = isImported ? "profile" : "history";
  const result = isImported ? job?.result : null;
  // Done with nothing in it: said, or the first step would come back as if nothing had been sent.
  const isEmpty = !hasHistory && job?.status === "done" && job.result?.unique_track_ids === 0;
  // An end is announced only to who saw the import under way: the others read it as they read the screen.
  const [hasRun, setHasRun] = useState(false);
  if (running && !hasRun) setHasRun(true);

  const title = running
    ? t("discover.importing.title")
    : failed
      ? t("discover.failed.title")
      : isEmpty
        ? t("discover.empty.title")
        : !isImported
          ? t("discover.start.title")
          : result
            ? t("discover.imported.found", { count: result.unique_track_ids })
            : t("discover.imported.title");
  // A failure says why above its button, where the user acts (ADR 0015).
  const intro = running
    ? t("discover.importing.intro")
    : failed
      ? null
      : isEmpty
        ? t("discover.empty.intro")
        : !isImported
          ? t("discover.start.intro")
          : result
            ? t("discover.imported.listens", { count: result.plays_total })
            : t("discover.imported.intro");

  return (
    <div className="flex flex-1 flex-col gap-6 md:justify-center md:gap-8">
      <div className="flex flex-col gap-2 text-center">
        <h2 className="text-2xl font-extrabold text-balance md:text-4xl">{title}</h2>
        {intro && <p className="text-pretty text-soft">{intro}</p>}
      </div>
      {/* One card on a phone, one for each step on a desktop. */}
      {/* An empty marker, not none: Safari stops announcing as a list one without a marker. */}
      <ol className="list-[''] flex flex-col gap-1 rounded-3xl border border-line bg-card px-4.5 py-4 md:grid md:grid-cols-3 md:gap-4 md:border-0 md:bg-transparent md:p-0">
        {STEPS.map((step, index) => (
          <li
            key={step}
            aria-current={step === next ? "step" : undefined}
            className="group flex min-h-14 items-center gap-3.5 md:flex-col md:items-start md:rounded-3xl md:border md:border-line md:p-5.5 md:aria-[current=step]:border-edge md:aria-[current=step]:bg-card"
          >
            {step === "history" && running ? (
              <span aria-hidden="true" className={`${NUMBER} border-3 border-line border-t-ink`} />
            ) : step === "history" && isImported ? (
              <span className={`${NUMBER} bg-line`}>
                <CheckIcon />
              </span>
            ) : (
              <span
                className={`${NUMBER} border border-edge text-soft group-aria-[current=step]:border-ink group-aria-[current=step]:bg-ink group-aria-[current=step]:font-extrabold group-aria-[current=step]:text-ground`}
              >
                {index + 1}
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 md:w-full md:flex-none">
              <p className="font-semibold text-soft group-aria-[current=step]:text-ink md:text-lg">
                {t(`discover.start.${step}.title`)}
              </p>
              {step === "history" && running ? (
                <RunningImport job={running} />
              ) : (
                <p className="text-sm text-soft">
                  {step === "history" && isImported
                    ? job?.finished_at
                      ? t("discover.imported.when", { when: formatDaysAgo(job.finished_at, language) })
                      : t("discover.imported.done")
                    : t(`discover.start.${step}.text`)}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <Announcement running={running} ended={hasRun ? title : null} />
      {failed && <FailedImport job={failed} />}
      {!running && !failed && !isImported && (
        <div className="mt-auto flex flex-col gap-3 md:mt-0 md:flex-row md:justify-center">
          <Link to="/import" className={`${buttonStyle("main")} md:w-auto md:px-7`}>
            {t("discover.start.haveFile")}
          </Link>
          <Link to="/import/request" className={`${buttonStyle("ghost")} md:w-auto md:px-7`}>
            {t("discover.start.howTo")}
          </Link>
        </div>
      )}
    </div>
  );
}

/** The step the import is at, in words. One the app does not know is still an import under way. */
function useStepWords({ status, progress }: Job) {
  const { t } = useTranslation();

  if (status === "pending") return t("discover.importing.step.waiting");
  if (progress?.step === "history_read") return t("discover.importing.step.history_read");
  if (progress?.step === "history_save") return t("discover.importing.step.history_save");
  return t("discover.importing.step.unknown");
}

/** The count of the step and how far it is, from 0 to 1, or null when the API gives none. */
function countOf({ progress }: Job) {
  if (!progress?.total || progress.done === null) return null;
  const { step, done, total } = progress;
  return { step, done, total, share: done / total };
}

function RunningImport({ job }: { job: Job }) {
  const { t } = useTranslation();
  const words = useStepWords(job);
  const count = countOf(job);

  // Never a time left (ADR 0015).
  const text = !count
    ? words
    : count.step === "history_save"
      ? t("discover.importing.saved", { count: count.done, total: count.total })
      : t("discover.importing.count", { step: words, done: count.done, total: count.total });

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-sm text-soft">{text}</p>
      <ProgressBar label={t("discover.start.history.title")} share={count?.share ?? null} />
    </div>
  );
}

/**
 * What a screen reader hears of the import: the step, each quarter of its count, then how it ended. Not each reading.
 * Always there: a screen reader only announces what changes inside it.
 */
function Announcement({ running, ended }: { running: Job | null; ended: string | null }) {
  return <output className="sr-only">{running ? <RunningAnnouncement job={running} /> : ended}</output>;
}

function RunningAnnouncement({ job }: { job: Job }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const words = useStepWords(job);
  const quarter = Math.floor((countOf(job)?.share ?? 0) * 4) / 4;

  return quarter === 0
    ? words
    : t("discover.importing.announce", { step: words, share: formatShare(quarter, language) });
}

/** Why the import failed, and when it can start again: the file is to be chosen again, the app does not keep it. */
function FailedImport({ job }: { job: Job }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const retryAt = job.error?.retry_at;
  // The date passed while the screen stays open is not seen: the button comes on the next visit.
  const [openedAt] = useState(() => Date.now());

  return (
    <div className="mt-auto flex flex-col gap-3 md:mt-0 md:w-full md:max-w-md md:self-center">
      <ErrorBlock failure={{ code: job.error?.code ?? null, waitSeconds: null, fields: [] }} />
      {retryAt && Date.parse(retryAt) > openedAt ? (
        <p className="text-center text-soft">
          {t("discover.failed.retryAt", {
            date: formatDate(retryAt, language, { weekday: "long", day: "numeric", month: "long" }),
            time: formatDate(retryAt, language, { hour: "numeric", minute: "2-digit" }),
          })}
        </p>
      ) : (
        <Link to="/import" className={buttonStyle("main")}>
          {t("discover.failed.startAgain")}
        </Link>
      )}
      {/* Its reason asks for a new file: the way to get one. */}
      {job.error?.code === "history_invalid_format" && (
        <Link to="/import/request" className={buttonStyle("ghost")}>
          {t("discover.start.howTo")}
        </Link>
      )}
    </div>
  );
}
