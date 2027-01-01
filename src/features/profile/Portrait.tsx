import { Link } from "@tanstack/react-router";
import type { ReactNode, Ref } from "react";
import { useTranslation } from "react-i18next";

import type { TasteProfileResponse } from "../../api/generated/museflow.schemas.ts";
import { useLanguage } from "../../i18n/useLanguage.ts";
import { useTagName } from "../../i18n/useTagName.ts";
import { formatDate, formatMonths } from "../../lib/format.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";

// The screen of 0054, whose address ADR 0015 settles: until then, the app says that the page does not exist.
const NEW_PLAYLIST: string = "/playlists/new";

type Props = {
  profile: TasteProfileResponse;
  title: Ref<HTMLHeadingElement>;
};

/**
 * The portrait the AI drew. Its texts are the AI's and the names of its genres and moods may be too: all shown as text
 * only. What it left empty is not shown.
 */
export function Portrait({ profile, title }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  const tagName = useTagName();
  const {
    personality_archetype: archetype,
    musical_identity_summary: summary,
    discovery_style: discovery,
    life_phase_insights: insights,
    current_vibe: now,
    core_identity: always,
    taste_timeline: eras,
  } = profile.profile;

  const facts = [
    // Without an archetype, the title of the profile is the heading below.
    archetype && profile.title,
    profile.is_default && t("profile.portrait.default"),
    t("profile.portrait.tracks", { count: profile.tracks_count }),
    formatDate(profile.updated_at, language, { day: "numeric", month: "long" }),
  ];

  return (
    <>
      {/* The colours of the wireframe, dark in both themes: its texts are light. */}
      <div className="flex flex-col gap-3 rounded-3xl bg-linear-to-b from-[#8a3a22] to-[#3a1812] px-5.5 py-6 text-[#f6e6dc] wrap-anywhere">
        <p className="text-sm">{facts.filter(Boolean).join(" · ")}</p>
        <h2
          ref={title}
          tabIndex={-1}
          className="text-3xl font-extrabold text-balance text-white outline-none md:text-4xl"
        >
          {archetype || profile.title}
        </h2>
        {summary && <p className="text-pretty">{summary}</p>}
        {discovery && (
          <p className="text-sm">
            {t("profile.portrait.discovery")} <strong className="font-semibold text-white">{discovery}</strong>
          </p>
        )}
      </div>

      {insights.length > 0 && (
        <Section title={t("profile.portrait.history")}>
          {insights.map((insight, index) => (
            // Never reordered, and two may be the same.
            <p key={index} className="text-pretty wrap-anywhere">
              {insight}
            </p>
          ))}
        </Section>
      )}
      <Genres title={t("profile.portrait.now")} weights={now} />
      <Genres title={t("profile.portrait.always")} weights={always} />

      {eras.length > 0 && (
        <Section title={t("profile.portrait.eras")}>
          <ol className="wrap-anywhere">
            {eras.map((era, index) => (
              <li key={index} className="flex flex-col gap-0.5 border-t border-line py-3">
                {era.era_label && <span className="font-semibold">{era.era_label}</span>}
                <span className="text-sm text-soft">{formatMonths(era.started_on, era.ended_on, language)}</span>
                {era.dominant_moods.length > 0 && (
                  <span className="text-sm">{era.dominant_moods.map((mood) => tagName("mood", mood)).join(" · ")}</span>
                )}
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Link to={NEW_PLAYLIST} className={`${buttonStyle("main")} flex-col py-1.5 md:max-w-md md:self-center`}>
        {t("profile.portrait.newPlaylist")}
        <span className="text-sm font-normal">{t("budget.paid")}</span>
      </Link>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

/** The genres of a weighting, the heaviest first. */
function Genres({ title, weights }: { title: string; weights: Record<string, number> }) {
  const tagName = useTagName();
  const genres = Object.entries(weights)
    .toSorted(([, one], [, other]) => other - one)
    .map(([genre]) => genre);

  if (genres.length === 0) return null;

  return (
    <Section title={title}>
      <ul className="flex flex-wrap gap-2 wrap-anywhere">
        {genres.map((genre) => (
          <li key={genre} className="rounded-2xl bg-line px-3.5 py-2">
            {tagName("genre", genre)}
          </li>
        ))}
      </ul>
    </Section>
  );
}
