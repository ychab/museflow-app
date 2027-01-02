import { readFileSync } from "node:fs";

import { expect, test } from "vitest";

import { GenreTag, Locale, MoodTag } from "../../src/api/generated/museflow.schemas.ts";
import { resources } from "../../src/i18n/i18n.ts";

type Tree = { [key: string]: string | Tree };

const PLURAL = /_(zero|one|two|few|many|other)$/;

function flatten(tree: Tree, prefix = ""): Record<string, string> {
  const texts: Record<string, string> = {};
  for (const [key, value] of Object.entries(tree)) {
    if (typeof value === "string") texts[prefix + key] = value;
    else Object.assign(texts, flatten(value, `${prefix}${key}.`));
  }
  return texts;
}

function placeholders(text: string) {
  return [...new Set(text.match(/{{.*?}}/g))].toSorted();
}

const languages = Object.entries(resources).map(([language, { translation }]) => ({
  language,
  texts: flatten(translation),
}));

const english = flatten(resources.en.translation);

test("the app speaks exactly the languages of the API's accounts", () => {
  expect(Object.keys(resources).toSorted()).toEqual(Object.values(Locale).toSorted());
});

test.each(languages)("$language has every text, with every plural form of its grammar", ({ language, texts }) => {
  // Spanish and French have a plural form for the millions that English lacks: the keys differ, the rule does not.
  const forms = new Intl.PluralRules(language).resolvedOptions().pluralCategories;
  const expected = Object.keys(english).flatMap((key) =>
    PLURAL.test(key) ? forms.map((form) => key.replace(PLURAL, `_${form}`)) : [key],
  );

  expect(Object.keys(texts).toSorted()).toEqual([...new Set(expected)].toSorted());
});

test.each(languages)("no text of $language is empty", ({ texts }) => {
  expect(Object.entries(texts).filter(([, text]) => text.trim() === "")).toEqual([]);
});

test.each(languages)("$language fills the same placeholders as English", ({ texts }) => {
  for (const [key, text] of Object.entries(texts)) {
    const source = english[key] ?? english[key.replace(PLURAL, "_other")] ?? "";
    expect(placeholders(text), key).toEqual(placeholders(source));
  }
});

test.each(languages)("$language names every genre and every mood the API knows", ({ texts }) => {
  const expected = [
    ...Object.values(GenreTag).map((tag) => `genre.${tag}`),
    ...Object.values(MoodTag).map((tag) => `mood.${tag}`),
  ];

  expect(expected.filter((key) => !(key in texts))).toEqual([]);
});

test("each colour of a playlist's band is named after a genre of the API", () => {
  const styles = readFileSync("src/styles.css", "utf8");

  const named = [...styles.matchAll(/\.band\[data-genre="([^"]+)"\]/g)].map(([, genre]) => genre);

  expect(named).not.toHaveLength(0);
  expect(Object.values(GenreTag)).toEqual(expect.arrayContaining(named));
});
