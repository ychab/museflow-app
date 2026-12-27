import { expect, test } from "vitest";

import { text } from "../../src/lib/text.ts";

test("a field missing from its form is a bug, said as such", () => {
  expect(() => text(new FormData(), "email")).toThrow("The form has no text field named email");
});
