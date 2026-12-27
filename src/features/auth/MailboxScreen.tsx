import { Trans, useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { ErrorBlock } from "../../ui/ErrorBlock.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useRegister } from "./data/useRegister.ts";

/** Says the same whatever the address: it never hints whether it has an account (ADR 0007). */
export function MailboxScreen({ email, onLeave }: { email: string; onLeave: () => void }) {
  const { t } = useTranslation();
  const locale = useLanguage();
  const { register, isPending, isSent, failure } = useRegister();

  return (
    <Screen
      back={
        <button type="button" onClick={onLeave}>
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
        <button
          type="button"
          disabled={isPending}
          onClick={() => register({ email, locale })}
          className={buttonStyle("ghost")}
        >
          {t("mailbox.resend")}
        </button>
        <button type="button" onClick={onLeave} className={buttonStyle("text")}>
          {t("mailbox.change")}
        </button>
      </div>
    </Screen>
  );
}
