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
      order: ["navigator"],
      caches: [],
      convertDetectedLanguage: (language) => language.split("-")[0] ?? language,
    },
    // The texts are bundled: ready before the first render, with no loading state.
    initAsync: false,
    // React already escapes every text it renders.
    interpolation: { escapeValue: false },
  });
