import { Link } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type {
  PlaylistDiscoveryCreateJobResponse,
  TrackHistoryImportJobResponse,
} from "../../api/generated/museflow.schemas.ts";
import type { ProfileBuild, StoppedBuild } from "../../api/profiles.ts";
import { useLanguage } from "../../i18n/useLanguage.ts";
import type { BuildStep } from "../../lib/buildStep.ts";
import type { PlaylistStep } from "../../lib/playlistStep.ts";
import { formatDaysAgo, formatShare } from "../../lib/format.ts";
import { BuildBar, useBuildWords } from "../../ui/BuildProgress.tsx";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { CheckIcon } from "../../ui/icons.tsx";
import { PlaylistBar, usePlaylistWords } from "../../ui/PlaylistProgress.tsx";
import { ProgressBar } from "../../ui/ProgressBar.tsx";
import { RetryDate } from "../../ui/RetryDate.tsx";
import { useFocusAfterStop } from "../../ui/useFocusAfterStop.ts";
import { ReadyProfile } from "./ReadyProfile.tsx";

const STEPS = ["history", "profile", "playlist"] as const;

type Step = (typeof STEPS)[number];

const NUMBER = "flex size-8 shrink-0 items-center justify-center rounded-full text-sm md:size-9 md:text-base";

type Job = TrackHistoryImportJobResponse;

type Props = {
  /** The latest import, if the API still has one. */
  job: Job | undefined;
  hasHistory: boolean;
  build: ProfileBuild;
  /** The latest discovery playlist asked for, if the API still has its job. */
  playlist: (PlaylistDiscoveryCreateJobResponse & { making: PlaylistStep | null }) | undefined;
  failedPlaylist: (job: PlaylistDiscoveryCreateJobResponse) => ReactNode;
  stoppedAction: (build: StoppedBuild) => ReactNode;
};

/** The way to the first playlist, where the user is on it, and how the jobs on that way go. */
export function FirstSteps({ job, hasHistory, build, playlist: asked, failedPlaylist, stoppedAction }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  const running = job?.status === "pending" || job?.status === "running" ? job : null;
  const failed = job?.status === "failed" ? job : null;
  const isImported = !running && !failed && hasHistory;
  // A profile comes after a history: nothing is told of it while the history is not there.
  const profile: ProfileBuild = isImported ? build : { state: "none" };
  const next: Step = !isImported ? "history" : profile.state === "ready" ? "playlist" : "profile";
  const result = isImported ? job?.result : null;
  // Shown whatever becomes of the history and the profile: it was asked for, and is followed here.
  const making = asked?.making ?? null;
  const made = asked?.result;
  // One block of failure at a time: those of the history and of the profile come first.
  const notMade = asked?.status === "failed" && !failed && profile.state !== "stopped" ? asked : null;
  // The screen of 0055: until then, the app says that the page does not exist.
  const madeAddress: string = `/playlists/${made?.playlist_id}`;
  // Done with nothing in it: said, or the first step would come back as if nothing had been sent.
  const isEmpty = !hasHistory && job?.status === "done" && job.result?.unique_track_ids === 0;
  // An end is announced only to who saw the job under way: the others read it as they read the screen.
  const underWay = running ? "history" : profile.state === "running" ? "profile" : making ? "playlist" : null;
  const [lastRun, setLastRun] = useState<Step | null>(null);
  if (underWay && underWay !== lastRun) setLastRun(underWay);
  const heading = useFocusAfterStop(profile.state);
  // "Follow it" goes with the making, and a focus that was on it is lost: to the title.
  const isMaking = making !== null;
  useEffect(() => {
    if (!isMaking && lastRun === "playlist" && document.activeElement === document.body) heading.current?.focus();
  }, [isMaking, lastRun, heading]);

  const title = running
    ? t("discover.importing.title")
    : failed
      ? t("discover.failed.title")
      : isEmpty
        ? t("discover.empty.title")
        : !isImported
          ? t("discover.start.title")
          : profile.state === "running"
            ? t("build.running.title")
            : profile.state === "stopped"
              ? t(profile.isPaused ? "build.paused" : "build.failed")
              : profile.state === "ready"
                ? t("build.ready")
                : result
                  ? t("discover.imported.found", { count: result.unique_track_ids })
                  : t("discover.imported.title");
  // A failure says why above its button, where the user acts (ADR 0015).
  const intro =
    failed || profile.state === "stopped"
      ? null
      : running || profile.state === "running"
        ? t("discover.importing.intro")
        : isEmpty
          ? t("discover.empty.intro")
          : !isImported
            ? t("discover.start.intro")
            : result
              ? t("discover.imported.listens", { count: result.plays_total })
              : t("discover.imported.intro");

  return (
    <div className="flex flex-1 flex-col gap-6 md:justify-center md:gap-8">
      {profile.state === "ready" ? (
        <ReadyProfile
          name={profile.name}
          title={heading}
          ask={making !== null || notMade ? null : made ? "new" : "first"}
        />
      ) : (
        <div className="flex flex-col gap-2 text-center">
          <h2 ref={heading} tabIndex={-1} className="text-2xl font-extrabold text-balance outline-none md:text-4xl">
            {title}
          </h2>
          {intro && <p className="text-pretty text-soft">{intro}</p>}
        </div>
      )}
      {/* One card on a phone, one for each step on a desktop. */}
      {/* An empty marker, not none: Safari stops announcing as a list one without a marker. */}
      <ol className="list-[''] flex flex-col gap-1 rounded-3xl border border-line bg-card px-4.5 py-4 md:grid md:grid-cols-3 md:gap-4 md:border-0 md:bg-transparent md:p-0">
        {STEPS.map((step, index) => {
          const isRunningStep =
            (step === "history" && running !== null) ||
            (step === "profile" && profile.state === "running") ||
            (step === "playlist" && making !== null);
          const isDone =
            (step === "history" && isImported) ||
            (step === "profile" && profile.state === "ready") ||
            (step === "playlist" && made != null);

          return (
            <li
              key={step}
              aria-current={step === next ? "step" : undefined}
              className="group flex min-h-14 items-center gap-3.5 md:flex-col md:items-start md:rounded-3xl md:border md:border-line md:p-5.5 md:aria-[current=step]:border-edge md:aria-[current=step]:bg-card"
            >
              {isRunningStep ? (
                <span aria-hidden="true" className={`${NUMBER} border-3 border-line border-t-ink`} />
              ) : isDone ? (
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
                  {/* Once one is asked for, it may not be the first. */}
                  {step === "playlist" && asked ? t("playlist.label") : t(`discover.start.${step}.title`)}
                </p>
                {step === "history" && running ? (
                  <RunningImport job={running} />
                ) : step === "profile" && profile.state === "running" ? (
                  <RunningBuild step={profile.step} />
                ) : step === "playlist" && asked && making ? (
                  <RunningPlaylist jobId={asked.id} step={making} />
                ) : step === "playlist" && made ? (
                  // The title comes from the AI: shown as text only.
                  <Link
                    to={madeAddress}
                    className="flex min-h-11 items-center underline underline-offset-4 wrap-anywhere"
                  >
                    {t("discover.ready.open", { title: made.title })}
                  </Link>
                ) : (
                  <p className="text-sm text-soft">
                    {step === "history" && isImported
                      ? job?.finished_at
                        ? t("discover.imported.when", { when: formatDaysAgo(job.finished_at, language) })
                        : t("discover.imported.done")
                      : step === "profile" && profile.state === "ready"
                        ? t("discover.ready.done")
                        : t(`discover.start.${step}.text`)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <Announcement
        running={running}
        build={profile.state === "running" ? profile.step : null}
        playlist={making}
        ended={
          lastRun === null
            ? null
            : lastRun !== "playlist"
              ? title
              : made
                ? t("playlist.ready")
                : t("playlist.failed.title")
        }
      />
      {failed && <FailedImport job={failed} />}
      {notMade && <div className="mt-auto md:mt-0">{failedPlaylist(notMade)}</div>}
      {profile.state === "stopped" && <div className="mt-auto md:mt-0">{stoppedAction(profile)}</div>}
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
      {isImported && profile.state === "none" && (
        <Link to="/profile/build" className={`${buttonStyle("main")} mt-auto md:mt-0 md:w-auto md:self-center md:px-7`}>
          <span className="flex flex-col py-1.5">
            {t("build.mine")}
            <span className="text-sm font-normal">{t("budget.paidLarge")}</span>
          </span>
        </Link>
      )}
    </div>
  );
}

function RunningBuild({ step }: { step: BuildStep }) {
  const words = useBuildWords(step);

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-sm text-soft">{words}</p>
      <BuildBar step={step} />
    </div>
  );
}

function RunningPlaylist({ jobId, step }: { jobId: string; step: PlaylistStep }) {
  const { t } = useTranslation();
  const words = usePlaylistWords(step);

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-sm text-soft">{words}</p>
      <PlaylistBar />
      <Link
        to="/playlists/new/$jobId"
        params={{ jobId }}
        className="flex min-h-11 items-center underline underline-offset-4"
      >
        {t("discover.ready.follow")}
      </Link>
    </div>
  );
}

function PlaylistAnnouncement({ step }: { step: PlaylistStep }) {
  return usePlaylistWords(step);
}

function BuildAnnouncement({ step }: { step: BuildStep }) {
  return useBuildWords(step);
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
 * What a screen reader hears of the jobs: the step, each quarter of the count of an import or each era of a build, then
 * how it ended. Not each reading. Always there: a screen reader only announces what changes inside it.
 */
function Announcement({
  running,
  build,
  playlist,
  ended,
}: {
  running: Job | null;
  build: BuildStep | null;
  playlist: PlaylistStep | null;
  ended: string | null;
}) {
  return (
    <output className="sr-only">
      {running ? (
        <RunningAnnouncement job={running} />
      ) : build ? (
        <BuildAnnouncement step={build} />
      ) : playlist ? (
        <PlaylistAnnouncement step={playlist} />
      ) : (
        ended
      )}
    </output>
  );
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
  const retryAt = job.error?.retry_at;
  // The date passed while the screen stays open is not seen: the button comes on the next visit.
  const [openedAt] = useState(() => Date.now());

  return (
    <div className="mt-auto flex flex-col gap-3 md:mt-0 md:w-full md:max-w-md md:self-center">
      <ErrorBlock failure={{ code: job.error?.code ?? null, waitSeconds: null, fields: [] }} />
      {retryAt && Date.parse(retryAt) > openedAt ? (
        <RetryDate date={retryAt} text="discover.failed.retryAt" />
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
