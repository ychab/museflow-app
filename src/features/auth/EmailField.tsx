import { useTranslation } from "react-i18next";

import { TextField } from "../../ui/TextField.tsx";

type Props = {
  refused: string[];
  defaultValue?: string | undefined;
  onType?: (email: string) => void;
};

export function EmailField({ refused, defaultValue, onType }: Props) {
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
      onChange={({ target }) => onType?.(target.value)}
      autoComplete="email"
      maxLength={255}
      required
    />
  );
}
