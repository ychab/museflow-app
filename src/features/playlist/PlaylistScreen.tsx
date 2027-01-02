import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { isHttps } from "../../lib/externalUrl.ts";
import { BandScreen } from "../../ui/BandScreen.tsx";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { Cover } from "../../ui/Cover.tsx";
import { EmptyState } from "../../ui/EmptyState.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { PlaylistIcon } from "../../ui/icons.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { NotFoundScreen } from "../../ui/NotFoundScreen.tsx";
import { usePlaylist } from "./data/usePlaylist.ts";

type Playlist = NonNullable<ReturnType<typeof usePlaylist>["playlist"]>;

/** A playlist as the user gets it. The titles, the names and the reason come from an AI and a provider: text only. */
export function PlaylistScreen({ playlistId }: { playlistId: string }) {
  const { t } = useTranslation();
  const { playlist, isMissing, failure, retry } = usePlaylist(playlistId);

  if (isMissing) return <NotFoundScreen />;

  return (
    <BandScreen
      back={<Link to="/">{t("discover.title")}</Link>}
      genre={playlist?.dominant_genre ?? null}
      band={
        <div className="flex items-center gap-4 md:gap-7">
          <Cover url={playlist?.cover ?? null} className="size-28 rounded-sm md:size-45 md:rounded-lg" />
          {/* The same heading before and after the reading: it keeps the focus. */}
          <div className="min-w-0 flex-1">
            <Heading title={playlist?.title ?? t("playlist.label")} isBeside>
              {playlist && <About playlist={playlist} />}
            </Heading>
          </div>
        </div>
      }
    >
      {playlist ? (
        <Tracks playlist={playlist} />
      ) : failure ? (
        <LoadError failure={failure} retry={retry} />
      ) : (
        <Loading />
      )}
    </BandScreen>
  );
}

function About({ playlist }: { playlist: Playlist }) {
  const { t } = useTranslation();
  const left = playlist.tracks.filter(({ score }) => score === null).length;

  return (
    <>
      <p className="text-sm">
        {t("playlist.screen.tracks", { count: playlist.tracks.length })}
        {playlist.tracks.length > 0 &&
          ` · ${left ? t("playlist.screen.left", { count: left }) : t("playlist.screen.allRated")}`}
      </p>
      {isHttps(playlist.url) && (
        // In a new tab: the list stays at hand.
        <a
          href={playlist.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center self-start text-ink underline underline-offset-4"
        >
          {t("playlist.screen.open")}
          <span className="sr-only"> {t("request.newTab")}</span>
        </a>
      )}
    </>
  );
}

function Tracks({ playlist }: { playlist: Playlist }) {
  const { t } = useTranslation();

  if (!playlist.tracks.length) {
    return (
      <EmptyState
        icon={<PlaylistIcon />}
        title={t("playlist.screen.empty.title")}
        text={t("playlist.screen.empty.text")}
      >
        <Link to="/playlists/new" className={buttonStyle("main")}>
          {t("playlist.new.title")}
        </Link>
      </EmptyState>
    );
  }

  return (
    <>
      {playlist.reasoning && (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">
            {t("playlist.screen.why")}
          </summary>
          <p className="max-w-160 pt-1 text-pretty text-soft wrap-anywhere">{playlist.reasoning}</p>
        </details>
      )}
      {/* An empty marker, not none: Safari stops announcing as a list one without a marker. */}
      <ol className="list-[''] flex max-w-215 flex-col">
        {playlist.tracks.map((track) => (
          <li key={track.id} className="flex min-h-15 items-center gap-3 py-1.5">
            <Cover url={track.cover} className="size-11 rounded-sm" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold wrap-anywhere">{track.name}</p>
              <p className="text-sm text-soft wrap-anywhere">{track.artists.join(", ")}</p>
            </div>
            <Score score={track.score} />
          </li>
        ))}
      </ol>
    </>
  );
}

const SCORE = "flex h-7 min-w-9 shrink-0 items-center justify-center rounded-full px-2.5 text-sm font-semibold";

function Score({ score }: { score: number | null }): ReactNode {
  const { t } = useTranslation();

  if (score === null) return <span className={`${SCORE} bg-alert text-ground`}>{t("playlist.screen.toRate")}</span>;
  return (
    <span className={`${SCORE} border border-line bg-card`}>
      <span aria-hidden="true">{score}</span>
      <span className="sr-only">{t("playlist.screen.rated", { score })}</span>
    </span>
  );
}

function Loading() {
  const { t } = useTranslation();

  return (
    <output aria-label={t("loading")} className="flex flex-col gap-3">
      {["first", "second", "third", "fourth"].map((row) => (
        <span key={row} className="block h-12 rounded-2xl bg-line" />
      ))}
    </output>
  );
}
