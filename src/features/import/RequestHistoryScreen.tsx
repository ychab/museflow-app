import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "../../ui/buttonStyle.ts";
import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";

const SPOTIFY_PRIVACY = "https://www.spotify.com/account/privacy/";

const STEPS = ["open", "tick", "confirm", "wait"] as const;

/** How to ask Spotify for the file of the listening history: only the user can. */
export function RequestHistoryScreen() {
  const { t } = useTranslation();

  return (
    <Screen back={<Link to="/">{t("discover.title")}</Link>}>
      <div className="my-auto flex flex-col gap-6 md:my-0">
        <Heading title={t("request.title")}>
          <p>{t("request.intro")}</p>
        </Heading>
        {/* An empty marker, not none: Safari stops announcing as a list one without a marker. */}
        <ol className="list-[''] flex flex-col gap-5">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-3.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-line text-sm font-extrabold">
                {index + 1}
              </span>
              <div className="flex flex-col gap-0.5 pt-1">
                <p className="leading-tight font-semibold">{t(`request.${step}.title`)}</p>
                <p className="text-pretty text-soft">{t(`request.${step}.text`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col gap-3">
        {/* In a new tab: the four steps stay at hand. */}
        <a href={SPOTIFY_PRIVACY} target="_blank" rel="noopener noreferrer" className={buttonStyle("main")}>
          {t("request.submit")}
          <span className="sr-only"> {t("request.newTab")}</span>
        </a>
        <Link to="/import" className={buttonStyle("ghost")}>
          {t("request.received")}
        </Link>
      </div>
    </Screen>
  );
}
