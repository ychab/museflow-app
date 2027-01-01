import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "../../ui/buttonStyle.ts";
import { EmptyState } from "../../ui/EmptyState.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { ProfileIcon } from "../../ui/icons.tsx";
import { Screen } from "../../ui/Screen.tsx";

export function ProfileScreen() {
  const { t } = useTranslation();

  return (
    <Screen>
      <Heading title={t("profile.title")} isEntry />
      <EmptyState icon={<ProfileIcon />} title={t("profile.empty.title")} text={t("profile.empty.text")}>
        {/* Discover is where the history starts, until the import has its screen. */}
        <Link to="/" className={buttonStyle("main")}>
          {t("history.import")}
        </Link>
      </EmptyState>
    </Screen>
  );
}
