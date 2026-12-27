import { useLocation, useNavigate } from "@tanstack/react-router";
import { Trans, useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { PendingButton } from "../../ui/PendingButton.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useRegister } from "./data/useRegister.ts";

/** Says the same whatever the address: it never hints whether it has an account (ADR 0007). */
export function MailboxScreen() {
  const { t } = useTranslation();
  const locale = useLanguage();
  const { register, isPending, isSent, failure } = useRegister();
  const navigate = useNavigate();
  // The guard of the route refuses an entry without it.
  const email = useLocation({ select: ({ state }) => String(state.email) });
  const leave = () => void navigate({ to: "/register", state: { email } });

  return (
    <Screen
      back={
        <button type="button" onClick={leave}>
          {t("mailbox.back")}
        </button>
      }
    >
      <Heading title={t("mailbox.title")}>
        <p>
          <Trans
            i18nKey="mailbox.sent"
            values={{ email }}
            components={{ strong: <strong className="wrap-anywhere text-ink" /> }}
          />
        </p>
        <p>{t("mailbox.nothing")}</p>
      </Heading>
      <div className="mt-auto flex flex-col gap-2">
        {failure && <ErrorBlock failure={failure} />}
        <output className="text-center">{isSent && t("mailbox.resent")}</output>
        <PendingButton kind="ghost" isPending={isPending} onClick={() => register({ email, locale })}>
          {t("mailbox.resend")}
        </PendingButton>
        <button type="button" onClick={leave} className={buttonStyle("text")}>
          {t("mailbox.change")}
        </button>
      </div>
    </Screen>
  );
}
