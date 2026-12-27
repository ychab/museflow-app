import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { useLanguage } from "../../i18n/useLanguage.ts";
import { text } from "../../lib/text.ts";
import { Form } from "../../ui/Form.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { LanguagePicker } from "../../ui/LanguagePicker.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { useRegister } from "./data/useRegister.ts";
import { EmailField } from "./EmailField.tsx";

export function RegisterScreen() {
  const { t } = useTranslation();
  const locale = useLanguage();
  const { register, isPending, failure } = useRegister();
  const navigate = useNavigate();
  const address = useLocation({ select: ({ state }) => state.email });

  async function showMailbox(email: string) {
    // Left in this entry too: the browser's Back finds the address typed.
    await navigate({ to: "/register", state: { email }, replace: true });
    await navigate({ to: "/register/sent", state: { email } });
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
          register({ email, locale }, { onSuccess: () => void showMailbox(email) });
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
