import { useTranslation } from "react-i18next";

import { isLanguage, type Language } from "./i18n.ts";

/** The language the app speaks now. */
export function useLanguage(): Language {
  const { resolvedLanguage } = useTranslation().i18n;
  return isLanguage(resolvedLanguage) ? resolvedLanguage : "en";
}
