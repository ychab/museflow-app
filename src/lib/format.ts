/** A share from 0 to 1 as a percentage, never rounded up: 100% means that nothing is left. */
export function formatShare(share: number, language: string) {
  return new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0, roundingMode: "floor" }).format(
    share,
  );
}

/** A date of the API, said in the time zone of the device. */
export function formatDate(date: string, language: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(language, options).format(new Date(date));
}

/** The size of a file, in the megabytes of 1024 × 1024 bytes that the API counts in. */
export function formatMegabytes(bytes: number, language: string) {
  return new Intl.NumberFormat(language, { style: "unit", unit: "megabyte", maximumFractionDigits: 1 }).format(
    // A small file is not an empty one: never "0 MB".
    Math.max(bytes / 1024 / 1024, 0.1),
  );
}
