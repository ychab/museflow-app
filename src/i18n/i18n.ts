import { createInstance } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import es from "./locales/es.json";
import fr from "./locales/fr.json";

export const resources = {
  en: { translation: en },
  fr: { translation: fr },
  es: { translation: es },
};

export type Language = keyof typeof resources;

const CHOSEN = "museflow.language";

export const i18n = createInstance();

// Screen readers pick their voice from the page's language.
i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
});

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: Object.keys(resources),
    fallbackLng: "en",
    // `fr-CA` is served `fr`.
    load: "languageOnly",
    nonExplicitSupportedLngs: true,
    detection: {
      // The user's choice on this device, or else the browser's language. Only a choice is stored: a detected language
      // would stay after the browser changes its own.
      order: ["localStorage", "navigator"],
      lookupLocalStorage: CHOSEN,
      caches: [],
      convertDetectedLanguage: (language) => language.slice(0, 2),
    },
    // The texts are bundled: ready before the first render, with no loading state.
    initAsync: false,
    // React already escapes every text it renders.
    interpolation: { escapeValue: false },
  });

export function isLanguage(value: string | undefined): value is Language {
  return value !== undefined && Object.hasOwn(resources, value);
}

/** Changes the app's language, and keeps it on this device. */
export async function chooseLanguage(language: string) {
  localStorage.setItem(CHOSEN, language);
  await i18n.changeLanguage(language);
}
