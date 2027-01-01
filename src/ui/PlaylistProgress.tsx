import { useTranslation } from "react-i18next";

import type { PlaylistStep } from "../lib/playlistStep.ts";
import { ProgressBar } from "./ProgressBar.tsx";

/** The step the making of a playlist is at, in words. */
export function usePlaylistWords(step: PlaylistStep) {
  const { t } = useTranslation();

  return t(`playlist.step.${step}`);
}

/** No count comes with a step, and one may go back: a bar with no end (ADR 0015). */
export function PlaylistBar() {
  const { t } = useTranslation();

  return <ProgressBar label={t("discover.start.playlist.title")} share={null} />;
}
