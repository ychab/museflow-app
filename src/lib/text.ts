/** Gives what was typed in a text field of a form. */
export function text(values: FormData, name: string): string {
  const value = values.get(name);
  if (typeof value !== "string") throw new TypeError(`The form has no text field named ${name}`);
  return value;
}
