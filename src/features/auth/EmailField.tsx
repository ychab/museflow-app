import { useTranslation } from "react-i18next";

import { TextField } from "../../ui/TextField.tsx";

export function EmailField({ refused }: { refused: string[] }) {
  const { t } = useTranslation();

  return (
    <TextField
      name="email"
      type="email"
      label={t("field.email.label")}
      placeholder={t("field.email.placeholder")}
      error={t("field.email.error")}
      refused={refused}
      autoComplete="email"
      maxLength={255}
      required
    />
  );
}
