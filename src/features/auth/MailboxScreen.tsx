import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { PendingButton } from "../../ui/PendingButton.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { readSentAddress } from "./data/sentAddress.ts";
import { useRegister } from "./data/useRegister.ts";

/** Says the same whatever the address: it never hints whether it has an account (ADR 0007). */
export function MailboxScreen() {
  const { t } = useTranslation();
  const locale = useLanguage();
  const { register, isPending, isSent, failure } = useRegister();
  const navigate = useNavigate();
  // Read once: the guard of the route made sure of it, and this screen stays for an instant after it is forgotten.
  const [email] = useState(() => String(readSentAddress()));
  const leave = () => void navigate({ to: "/register", replace: true });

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
      <div className="mt-auto flex flex-col gap-2 md:mt-0">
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
