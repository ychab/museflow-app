import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { Heading } from "../../ui/Heading.tsx";

export function DiscoverScreen() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6">
      <Heading title={t("shell.tagline")} />
      {/* Until the bar of the five entries (ADR 0015), which comes with wave 1. */}
      <Link to="/account" className="flex min-h-11 items-center underline underline-offset-4">
        {t("account.title")}
      </Link>
    </main>
  );
}
