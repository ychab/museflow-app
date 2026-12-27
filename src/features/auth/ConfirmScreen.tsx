import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { text } from "../../lib/text.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { Form } from "../../ui/Form.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { TextField } from "../../ui/TextField.tsx";
import { readLinkToken } from "./data/linkToken.ts";
import { useConfirmRegistration } from "./data/useConfirmRegistration.ts";

export function ConfirmScreen() {
  const { t } = useTranslation();
  const { confirm, isPending, failure } = useConfirmRegistration();
  const token = readLinkToken();

  const newLink = (
    <Link to="/register" className={buttonStyle("ghost")}>
      {t("confirm.newLink")}
    </Link>
  );

  if (token === null) {
    return (
      <Screen>
        <Heading title={t("confirm.noLink.title")}>
          <p>{t("confirm.noLink.text")}</p>
        </Heading>
        {newLink}
      </Screen>
    );
  }

  return (
    <Screen>
      <Heading title={t("confirm.title")}>
        <p>{t("confirm.intro")}</p>
      </Heading>
      <Form
        submitLabel={t("confirm.submit")}
        onSubmit={(values) => confirm({ token, password: text(values, "password") })}
        isPending={isPending}
        failure={failure}
      >
        {(refused) => (
          <TextField
            name="password"
            type="password"
            label={t("field.password.label")}
            hint={t("field.password.rule")}
            error={t("field.password.tooShort")}
            refused={refused}
            autoComplete="new-password"
            minLength={8}
            maxLength={100}
            required
          />
        )}
      </Form>
      {failure?.code === "link_invalid" && newLink}
      {failure?.code === "email_taken" && (
        <Link to="/login" className={buttonStyle("ghost")}>
          {t("login.submit")}
        </Link>
      )}
    </Screen>
  );
}
