import { Link } from "@tanstack/react-router";
import type { Ref } from "react";
import { useTranslation } from "react-i18next";

import { portraitCard, portraitTitle } from "../../ui/portraitStyle.ts";
import { usePortrait } from "./data/usePortrait.ts";

type Props = {
  name: string;
  title: Ref<HTMLHeadingElement>;
  /** The button that asks for a playlist: none while the latest one is being made, or failed and says how to go on. */
  ask: "first" | "new" | null;
};

/** The profile is ready: who the AI says the user is, and what to do with it. */
export function ReadyProfile({ name, title, ask }: Props) {
  const { t } = useTranslation();
  const { portrait, isReading } = usePortrait(name);
  const archetype = portrait?.personality_archetype;

  return (
    <div className={`${portraitCard} gap-4.5 md:items-center md:text-center`}>
      <div className="flex flex-col gap-2">
        {archetype && <p className="text-sm">{t("build.ready")}</p>}
        {/* Written by the AI: shown as text only. */}
        <h2 ref={title} tabIndex={-1} className={`${portraitTitle} wrap-anywhere`}>
          {archetype ?? t("build.ready")}
        </h2>
        {/* Holds the place of the summary, so that the buttons move less under a finger. */}
        {isReading && <div className="h-12 w-full rounded-2xl bg-white/15" />}
        {portrait?.musical_identity_summary && (
          <p className="text-pretty wrap-anywhere">{portrait.musical_identity_summary}</p>
        )}
      </div>
      {ask && (
        <Link
          to="/playlists/new"
          className="flex min-h-13 w-full flex-col items-center justify-center rounded-full bg-white px-5 py-1.5 text-center font-semibold text-[#3a1812] outline-white md:w-auto md:px-7"
        >
          {t(ask === "first" ? "discover.ready.create" : "profile.portrait.newPlaylist")}
          <span className="text-sm font-normal">{t("budget.paid")}</span>
        </Link>
      )}
      <Link
        to="/profile"
        className="flex min-h-11 items-center justify-center underline underline-offset-4 outline-white"
      >
        {t("discover.ready.read")}
      </Link>
    </div>
  );
}
