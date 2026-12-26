import "i18next";
import type en from "./locales/en.json";

// Teaches the compiler the translation keys: a key that does not exist fails the type check.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: { translation: typeof en };
  }
}
