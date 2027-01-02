import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { text } from "../../lib/text.ts";
import { buttonStyle } from "../../ui/buttonStyle.ts";
import { Form } from "../../ui/Form.tsx";
import { Heading } from "../../ui/Heading.tsx";
import { Screen } from "../../ui/Screen.tsx";
import { TextField } from "../../ui/TextField.tsx";
import { useBuildProfile } from "./data/useBuildProfile.ts";

type Props = {
  /** When the used up budget starts again, or null while some is left. */
  renewsAt: string | null;
  /** What is used of the budget. */
  cost: ReactNode;
};

/** The title of the profile, and the paid button that queues its build. */
export function BuildProfileScreen({ renewsAt, cost }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { build, isPending, failure } = useBuildProfile(renewsAt);

  return (
    <Screen back={<Link to="/">{t("discover.title")}</Link>}>
      <Heading title={t("build.title")}>
        <p>{t("build.intro")}</p>
      </Heading>
      <Form
        submitLabel={t("build.submit")}
        paid={{ renewsAt, isLarge: true }}
        isPending={isPending}
        failure={failure}
        onSubmit={(values) => build(text(values, "title"), { onSuccess: () => void navigate({ to: "/" }) })}
      >
        {(refused) => (
          <>
            <TextField
              name="title"
              label={t("build.field.label")}
              hint={t("build.field.hint")}
              error={t("build.field.error")}
              refused={refused}
              defaultValue={t("build.field.default")}
              required
              // Not a civility, which a browser may suggest for a field of this name.
              autoComplete="off"
              maxLength={255}
              // The API makes the address of the profile out of it: a letter or a digit is needed.
              pattern=".*[\p{L}\p{N}].*"
            />
            {failure?.code === "taste_no_seed" && (
              <Link to="/import" className={buttonStyle("ghost")}>
                {t("history.import")}
              </Link>
            )}
            {/* Its link leaves the screen, and a name typed is then lost: accepted, it is quick to type again. */}
            {cost}
          </>
        )}
      </Form>
    </Screen>
  );
}
