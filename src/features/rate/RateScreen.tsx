import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "../../ui/buttonStyle.ts";
import { EmptyState } from "../../ui/EmptyState.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { RateIcon } from "../../ui/icons.tsx";
import { Screen } from "../../ui/Screen.tsx";

export function RateScreen() {
  const { t } = useTranslation();

  return (
    <Screen>
      <Heading title={t("rate.title")} isEntry />
      <EmptyState icon={<RateIcon />} title={t("rate.empty.title")} text={t("rate.empty.text")}>
        {/* Discover is where the history starts, until the import has its screen. */}
        <Link to="/" className={buttonStyle("main")}>
          {t("history.import")}
        </Link>
      </EmptyState>
    </Screen>
  );
}
