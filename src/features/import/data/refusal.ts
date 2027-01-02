/** 100 MB, as the API counts them: what it takes at most. */
const MAX_BYTES = 100 * 1024 * 1024;

/** Why a file is not even sent, in the words of the API's codes, or null when it may be. */
export function refusal({ name, type, size }: File): "archive_invalid" | "archive_too_large" | null {
  // The name or the type: a phone does not always give both.
  const isZip = name.toLowerCase().endsWith(".zip") || type === "application/zip";
  if (!isZip) return "archive_invalid";
  return size > MAX_BYTES ? "archive_too_large" : null;
}
