import "i18next";
import type en from "./locales/en.json";

// Teaches the compiler the translation keys: a key that does not exist fails the type check.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    // Without the names of the genres and of the moods, which `useTagName` reads: hundreds of keys, and the union of
    // them all is then too complex for the compiler.
    resources: { translation: Omit<typeof en, "genre" | "mood"> };
  }
}
