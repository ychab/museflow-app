import { useId } from "react";
import { useTranslation } from "react-i18next";

import { chooseLanguage } from "../i18n/i18n.ts";

// Each in its own language: a user lost in the wrong one must recognise theirs.
const NAMES = { en: "English", fr: "Français", es: "Español" };

export function LanguagePicker() {
  const { t, i18n } = useTranslation();
  const id = useId();

  return (
    <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
      <div>
        <label htmlFor={id} className="font-semibold">
          {t("language.label")}
        </label>
        <p id={`${id}-hint`} className="text-sm text-soft">
          {t("language.hint")}
        </p>
      </div>
      <select
        id={id}
        aria-describedby={`${id}-hint`}
        value={i18n.resolvedLanguage}
        onChange={({ target }) => void chooseLanguage(target.value)}
        className="h-11 rounded-full border border-edge bg-card px-4"
      >
        {Object.entries(NAMES).map(([language, name]) => (
          <option key={language} value={language}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}
