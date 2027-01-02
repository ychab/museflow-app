import { Link } from "@tanstack/react-router";
import type { ParseKeys } from "i18next";
import { Trans, useTranslation } from "react-i18next";

import { Heading } from "../../ui/Heading.tsx";
import { ChevronIcon } from "../../ui/icons.tsx";
import { Screen } from "../../ui/Screen.tsx";

const ESSENTIALS = ["ai", "kept", "readers", "leave"] as const;

// Checked as keys, and typed as these ones only: `<Trans>` is too complex for the compiler with every key of the app.
const DETAILS = [
  {
    title: "privacy.kept.title",
    paragraphs: [
      "privacy.kept.account",
      "privacy.kept.plays",
      "privacy.kept.tastes",
      "privacy.kept.playlists",
      "privacy.kept.rest",
    ],
  },
  { title: "privacy.file.title", paragraphs: ["privacy.file.content", "privacy.file.storage"] },
  {
    title: "privacy.receivers.title",
    paragraphs: [
      "privacy.receivers.ai",
      "privacy.receivers.aiKeeps",
      "privacy.receivers.provider",
      "privacy.receivers.hosts",
      "privacy.receivers.messages",
    ],
  },
  {
    title: "privacy.deletion.title",
    paragraphs: [
      "privacy.deletion.how",
      "privacy.deletion.backups",
      "privacy.deletion.tracks",
      "privacy.deletion.logs",
      "privacy.deletion.others",
      "privacy.deletion.yourself",
    ],
  },
  { title: "privacy.question.title", paragraphs: ["privacy.question.text"] },
] as const satisfies readonly { title: ParseKeys; paragraphs: readonly ParseKeys[] }[];

/**
 * "Your data": what the app keeps and sends. The facts are those of the backend's privacy page, which stays the
 * reference: a change there is checked against these texts (docs/product/your-data.md).
 */
export function PrivacyScreen({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { t } = useTranslation();

  return (
    <Screen
      isReading
      back={
        isLoggedIn ? <Link to="/account">{t("account.title")}</Link> : <Link to="/register">{t("register.title")}</Link>
      }
    >
      <Heading title={t("privacy.title")}>
        <p>{t("privacy.intro")}</p>
      </Heading>
      <ul className="flex flex-col md:grid md:grid-cols-2 md:gap-4">
        {ESSENTIALS.map((essential) => (
          <li
            key={essential}
            className="flex flex-col gap-1 border-t border-line py-3 md:rounded-3xl md:border md:bg-card md:px-5 md:py-5"
          >
            <h2 className="text-lg leading-tight font-extrabold">{t(`privacy.essentials.${essential}.title`)}</h2>
            <p className="text-sm text-pretty text-soft">{t(`privacy.essentials.${essential}.text`)}</p>
          </li>
        ))}
      </ul>
      <section className="flex flex-col">
        <h2 className="mb-2 text-xl font-extrabold">{t("privacy.details")}</h2>
        {DETAILS.map(({ title, paragraphs }) => (
          <details key={title} className="group border-t border-line">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
              <h3>{t(title)}</h3>
              <span className="group-open:rotate-180">
                <ChevronIcon />
              </span>
            </summary>
            <div className="flex flex-col gap-3 pt-0.5 pb-5 text-sm text-pretty text-soft">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>
                  <Trans i18nKey={paragraph} components={{ strong: <strong className="font-semibold text-ink" /> }} />
                </p>
              ))}
            </div>
          </details>
        ))}
      </section>
    </Screen>
  );
}
