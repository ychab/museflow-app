/** Whether a text of the address is an identifier of the API, and so safe to put in the path of a call. */
export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value);
}
