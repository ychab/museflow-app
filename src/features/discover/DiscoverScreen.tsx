import { useTranslation } from "react-i18next";

import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";

export function DiscoverScreen() {
  const { t } = useTranslation();

  return (
    <Screen>
      <Heading title={t("discover.title")} isEntry />
      <p className="flex flex-1 items-center justify-center text-center text-xl text-balance">{t("shell.tagline")}</p>
    </Screen>
  );
}
