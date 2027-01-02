import { resources } from "./i18n.ts";
import { useLanguage } from "./useLanguage.ts";

/** The name of a genre or a mood of the API in the app's language. One the app does not know shows as it is. */
export function useTagName() {
  const language = useLanguage();

  return (kind: "genre" | "mood", tag: string) => {
    const names: Record<string, string> = resources[language].translation[kind];
    // The tag was written by an AI: "constructor" must not read what every object holds.
    return (Object.hasOwn(names, tag) && names[tag]) || tag;
  };
}
