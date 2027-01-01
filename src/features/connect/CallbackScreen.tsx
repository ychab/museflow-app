import { useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useCompleteConnection } from "./data/useCompleteConnection.ts";

/** Back from Spotify: the time to end the connection, then Discover, or the connection again. */
export function CallbackScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useCompleteConnection((failed) => {
    void navigate(failed === null ? { to: "/", replace: true } : { to: "/connect", search: { failed }, replace: true });
  });

  return (
    <Screen>
      <Heading title={t("connect.completing")}>
        <p>
          <output>{t("pending")}</output>
        </p>
      </Heading>
    </Screen>
  );
}
