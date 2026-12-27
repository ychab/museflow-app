import { useTranslation } from "react-i18next";

import { TextField } from "../../ui/TextField.tsx";

export function EmailField({ refused, defaultValue }: { refused: string[]; defaultValue?: string | undefined }) {
  const { t } = useTranslation();

  return (
    <TextField
      name="email"
      type="email"
      label={t("field.email.label")}
      placeholder={t("field.email.placeholder")}
      error={t("field.email.error")}
      refused={refused}
      defaultValue={defaultValue}
      autoComplete="email"
      maxLength={255}
      required
    />
  );
}
