import { useTranslation } from "react-i18next";

export function DiscoverScreen() {
  const { t } = useTranslation();

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <h1 className="text-center text-3xl font-extrabold text-balance">{t("shell.tagline")}</h1>
    </main>
  );
}
