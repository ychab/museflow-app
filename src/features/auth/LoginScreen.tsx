import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

import { text } from "../../lib/text.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { Form } from "../../ui/Form.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { TextField } from "../../ui/TextField.tsx";
import { useLogin } from "./data/useLogin.ts";
import { EmailField } from "./EmailField.tsx";

// A name, the same in every language.
const APP_NAME = "MuseFlow";
const COVERS = ["orange", "teal", "pink", "sand", "blue", "violet", "gold", "green"];

export function LoginScreen({ hasEnded }: { hasEnded: boolean }) {
  const { t } = useTranslation();
  const { logIn, isPending, failure } = useLogin();

  return (
    <Screen>
      <div aria-hidden="true" className="grid grid-cols-4 gap-2">
        {COVERS.map((cover) => (
          <div key={cover} className="cover aspect-square rounded-sm" />
        ))}
      </div>
      <Heading title={APP_NAME}>
        <p>{t("shell.tagline")}</p>
      </Heading>
      {hasEnded && <p className="rounded-3xl border border-edge px-5 py-4">{t("login.ended")}</p>}
      <Form
        submitLabel={t("login.submit")}
        onSubmit={(values) => logIn({ email: text(values, "email"), password: text(values, "password") })}
        isPending={isPending}
        failure={failure}
      >
        {(refused) => (
          <>
            <EmailField refused={refused} />
            <TextField
              name="password"
              type="password"
              label={t("field.password.label")}
              error={t("field.password.error")}
              refused={refused}
              autoComplete="current-password"
              maxLength={100}
              required
            />
          </>
        )}
      </Form>
      <Link to="/register" className={buttonStyle("ghost")}>
        {t("login.register")}
      </Link>
    </Screen>
  );
}
