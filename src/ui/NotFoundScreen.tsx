import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "./buttonStyle.ts";
import { Heading } from "./Heading.tsx";
import { Screen } from "./Screen.tsx";

/** An address the app does not know: a mistyped or an old link (ADR 0015). Logged out, the home leads to the login. */
export function NotFoundScreen() {
  const { t } = useTranslation();

  return (
    <Screen>
      <Heading title={t("notFound.title")}>
        <p>{t("notFound.text")}</p>
      </Heading>
      <Link to="/" className={buttonStyle("main")}>
        {t("notFound.home")}
      </Link>
    </Screen>
  );
}
