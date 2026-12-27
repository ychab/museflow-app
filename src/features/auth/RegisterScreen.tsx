import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { text } from "../../lib/text.ts";
import { Form } from "../../ui/Form.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { LanguagePicker } from "../../ui/LanguagePicker.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useRegister } from "./data/useRegister.ts";
import { EmailField } from "./EmailField.tsx";
import { MailboxScreen } from "./MailboxScreen.tsx";

export function RegisterScreen() {
  const { t } = useTranslation();
  const locale = useLanguage();
  const { register, isPending, failure } = useRegister();
  const [address, setAddress] = useState("");
  const [isSent, setIsSent] = useState(false);

  if (isSent) return <MailboxScreen email={address} onLeave={() => setIsSent(false)} />;

  return (
    <Screen back={<Link to="/login">{t("register.back")}</Link>}>
      <Heading title={t("register.title")}>
        <p>{t("register.intro")}</p>
      </Heading>
      <Form
        submitLabel={t("register.submit")}
        onSubmit={(values) => {
          const email = text(values, "email");
          setAddress(email);
          register({ email, locale }, { onSuccess: () => setIsSent(true) });
        }}
        isPending={isPending}
        failure={failure}
      >
        {(refused) => (
          <>
            <EmailField refused={refused} defaultValue={address} />
            <LanguagePicker />
          </>
        )}
      </Form>
    </Screen>
  );
}
