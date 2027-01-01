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
