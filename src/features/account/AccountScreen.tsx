import { useTranslation } from "react-i18next";

import { Heading } from "../../ui/Heading.tsx";
import { LoadError } from "../../ui/LoadError.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useMe } from "./data/useMe.ts";
import { LogoutButton } from "./LogoutButton.tsx";

/** The account and, with their tickets, its settings. The logout stays at the very bottom, below them. */
export function AccountScreen() {
  const { t } = useTranslation();
  const { me, failure, retry } = useMe();

  return (
    <Screen>
      <Heading title={t("account.title")} isEntry />
      {failure ? (
        <LoadError failure={failure} retry={retry} />
      ) : (
        <dl className="flex min-h-13 items-center justify-between gap-4 border-y border-line">
          <dt className="font-semibold">{t("account.email")}</dt>
          <dd className="min-w-0 py-3 wrap-anywhere text-soft">
            {me ? me.email : <output aria-label={t("loading")} className="block h-4 w-40 rounded bg-line" />}
          </dd>
        </dl>
      )}
      <LogoutButton kind="ghost" className="mt-auto" />
    </Screen>
  );
}
