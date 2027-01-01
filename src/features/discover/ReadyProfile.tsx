import { Link } from "@tanstack/react-router";
import type { Ref } from "react";
import { useTranslation } from "react-i18next";

import { usePortrait } from "./data/usePortrait.ts";

// The screen of 0054, whose address ADR 0015 settles: until then, the app says that the page does not exist.
const NEW_PLAYLIST: string = "/playlists/new";

/** The profile is ready: who the AI says the user is, and what to do with it. */
export function ReadyProfile({ name, title }: { name: string; title: Ref<HTMLHeadingElement> }) {
  const { t } = useTranslation();
  const { portrait, isReading } = usePortrait(name);
  const archetype = portrait?.personality_archetype;

  return (
    // The colours of the wireframe, dark in both themes: its texts are light.
    <div className="flex flex-col gap-4.5 rounded-3xl bg-linear-to-b from-[#8a3a22] to-[#3a1812] px-5.5 py-6 text-[#f6e6dc] md:items-center md:text-center">
      <div className="flex flex-col gap-2">
        {archetype && <p className="text-sm">{t("build.ready")}</p>}
        {/* Written by the AI: shown as text only. */}
        <h2
          ref={title}
          tabIndex={-1}
          className="text-3xl font-extrabold text-balance text-white outline-none wrap-anywhere md:text-4xl"
        >
          {archetype ?? t("build.ready")}
        </h2>
        {/* Holds the place of the summary, so that the buttons move less under a finger. */}
        {isReading && <div className="h-12 w-full rounded-2xl bg-white/15" />}
        {portrait?.musical_identity_summary && (
          <p className="text-pretty wrap-anywhere">{portrait.musical_identity_summary}</p>
        )}
      </div>
      <Link
        to={NEW_PLAYLIST}
        className="flex min-h-13 w-full flex-col items-center justify-center rounded-full bg-white px-5 py-1.5 text-center font-semibold text-[#3a1812] outline-white md:w-auto md:px-7"
      >
        {t("discover.ready.create")}
        <span className="text-sm font-normal">{t("budget.paid")}</span>
      </Link>
      <Link
        to="/profile"
        className="flex min-h-11 items-center justify-center underline underline-offset-4 outline-white"
      >
        {t("discover.ready.read")}
      </Link>
    </div>
  );
}
