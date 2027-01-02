import { useTranslation } from "react-i18next";

import { useLanguage } from "../i18n/useLanguage.ts";
import { formatDate } from "../lib/format.ts";

/** From when what failed can be done again, in the time of the device. */
export function RetryDate({
  date,
  text,
}: {
  date: string;
  text: "discover.failed.retryAt" | "build.retryAt" | "playlist.failed.retryAt";
}) {
  const { t } = useTranslation();
  const language = useLanguage();

  return (
    <p className="text-center text-soft">
      {t(text, {
        date: formatDate(date, language, { weekday: "long", day: "numeric", month: "long" }),
        time: formatDate(date, language, { hour: "numeric", minute: "2-digit" }),
      })}
    </p>
  );
}
