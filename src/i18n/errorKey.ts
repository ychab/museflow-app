import en from "./locales/en.json";

type KnownCode = keyof typeof en.error.code;

/** Gives the text of an error code: a general one for a code the app does not know, or not yet (ADR 0015). */
export function errorKey(code: string | null) {
  return `error.code.${code !== null && isKnown(code) ? code : "unknown"}` as const;
}

function isKnown(code: string): code is KnownCode {
  return Object.hasOwn(en.error.code, code);
}
