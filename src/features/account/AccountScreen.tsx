import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { PendingButton } from "../../ui/PendingButton.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useLogout } from "./data/useLogout.ts";
import { useMe } from "./data/useMe.ts";

/** The account and, with their tickets, its settings. The logout stays at the very bottom, below them. */
export function AccountScreen() {
  const { t } = useTranslation();
  const { me, failure, retry } = useMe();
  const { logOut, isPending } = useLogout();

  return (
    <Screen back={<Link to="/">{t("account.back")}</Link>}>
      <Heading title={t("account.title")} />
      {failure ? (
        <>
          <ErrorBlock failure={failure} />
          <button type="button" onClick={() => void retry()} className={buttonStyle("main")}>
            {t("error.retry")}
          </button>
        </>
      ) : (
        <dl className="flex min-h-13 items-center justify-between gap-4 border-y border-line">
          <dt className="font-semibold">{t("account.email")}</dt>
          <dd className="min-w-0 py-3 wrap-anywhere text-soft">
            {me ? me.email : <output aria-label={t("loading")} className="block h-4 w-40 rounded bg-line" />}
          </dd>
        </dl>
      )}
      <PendingButton kind="ghost" isPending={isPending} onClick={() => logOut()} className="mt-auto">
        {t("account.logout")}
      </PendingButton>
    </Screen>
  );
}
