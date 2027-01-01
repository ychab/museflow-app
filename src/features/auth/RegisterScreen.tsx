import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { text } from "../../lib/text.ts";
import { Form } from "../../ui/Form.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { LanguagePicker } from "../../ui/LanguagePicker.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { keepSentAddress, keepTypedAddress, readTypedAddress } from "./data/sentAddress.ts";
import { useRegister } from "./data/useRegister.ts";
import { EmailField } from "./EmailField.tsx";

export function RegisterScreen() {
  const { t } = useTranslation();
  const locale = useLanguage();
  const { register, isPending, isSent, failure } = useRegister();
  const navigate = useNavigate();
  // Typed before: the user came back to finish or correct it.
  const [address] = useState(readTypedAddress);

  function showMailbox(email: string) {
    keepSentAddress(email);
    void navigate({ to: "/register/sent" });
  }
  return (
    <Screen back={<Link to="/login">{t("register.back")}</Link>}>
      <Heading title={t("register.title")}>
        <p>{t("register.intro")}</p>
      </Heading>
      <Form
        submitLabel={t("register.submit")}
        onSubmit={(values) => {
          const email = text(values, "email");
          register({ email, locale }, { onSuccess: () => showMailbox(email) });
        }}
        // Sent, but the next screen may still be loading: a second press would send a second email.
        isPending={isPending || isSent}
        failure={failure}
      >
        {(refused) => (
          <>
            <EmailField refused={refused} defaultValue={address ?? undefined} onType={keepTypedAddress} />
            <LanguagePicker />
            <div className="text-sm text-soft">
              <p>{t("register.ai")}</p>
              <Link
                to="/privacy"
                className="flex min-h-11 items-center font-semibold text-ink underline underline-offset-4"
              >
                {t("register.privacy")}
              </Link>
            </div>
          </>
        )}
      </Form>
    </Screen>
  );
}
