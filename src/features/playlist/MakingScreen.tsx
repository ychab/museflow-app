import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import type { PlaylistDiscoveryCreateJobResponse } from "../../api/generated/museflow.schemas.ts";
import type { PlaylistStep } from "../../lib/playlistStep.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { FailedPlaylist } from "../../ui/FailedPlaylist.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { CheckIcon } from "../../ui/icons.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { NotFoundScreen } from "../../ui/NotFoundScreen.tsx";
import { PlaylistBar, usePlaylistWords } from "../../ui/PlaylistProgress.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { usePlaylistJob } from "./data/usePlaylistJob.ts";

/** A playlist being made, then ready or failed: the screen of its job, which a reload finds again. */
export function MakingScreen({ jobId }: { jobId: string }) {
  const { t } = useTranslation();
  const { job, step, isMissing, failure, retry } = usePlaylistJob(jobId);
  const back = <Link to="/">{t("discover.title")}</Link>;

  if (isMissing) return <NotFoundScreen />;
  if (job) return <Made job={job} step={step} back={back} />;
  return (
    <Screen back={back}>
      <Heading title={t("playlist.making.title")} />
      {failure ? (
        <LoadError failure={failure} retry={retry} />
      ) : (
        <output aria-label={t("loading")} className="block h-40 rounded-3xl bg-line" />
      )}
    </Screen>
  );
}

type Props = { job: PlaylistDiscoveryCreateJobResponse; step: PlaylistStep; back: ReactNode };

function Made({ job, step, back }: Props) {
  const { t } = useTranslation();
  const words = usePlaylistWords(step);
  const { status, result, error } = job;
  const isRunning = status === "pending" || status === "running";
  // The screen of 0055: until then, the app says that the page does not exist.
  const playlist: string = `/playlists/${result?.playlist_id}`;
  // The title comes from the AI: shown as text only.
  const title = result?.title ?? t(isRunning ? "playlist.making.title" : "playlist.failed.title");

  return (
    <Screen back={back}>
      <Heading title={title} />
      {/* Says the step, then the end: always there, as a screen reader only announces what changes inside it. */}
      <output className="sr-only">{isRunning ? words : title}</output>
      {isRunning && (
        <>
          <div className="mx-auto flex w-full max-w-52 flex-col items-center gap-4 text-center">
            <PlaylistBar />
            <p className="font-semibold">{words}</p>
          </div>
          <p className="text-center text-pretty text-soft">{t("playlist.making.intro")}</p>
          <div className="mt-auto md:mt-0">
            <Link to="/" className={buttonStyle("ghost")}>
              {t("playlist.making.leave")}
            </Link>
          </div>
        </>
      )}
      {result && (
        <>
          <span className="mx-auto flex size-18 items-center justify-center rounded-full bg-good text-ground">
            <CheckIcon />
          </span>
          <p className="text-center text-pretty text-soft">{t("playlist.made.text", { count: result.tracks_count })}</p>
          <div className="mt-auto md:mt-0">
            <Link to={playlist} className={buttonStyle("main")}>
              {t("playlist.made.open")}
            </Link>
          </div>
        </>
      )}
      {status === "failed" && (
        <div className="mt-auto md:mt-0">
          <FailedPlaylist jobId={job.id} error={error} />
        </div>
      )}
    </Screen>
  );
}
