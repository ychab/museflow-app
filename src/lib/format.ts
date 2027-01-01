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

/** Midnight of the day on the device, on a scale without daylight saving: two of them are whole days apart. */
function calendarDay(moment: Date) {
  return Date.UTC(moment.getFullYear(), moment.getMonth(), moment.getDate());
}

/** The day of a date of the API, said from today on the device: "today", "yesterday", "3 days ago". */
export function formatDaysAgo(date: string, language: string) {
  const days = (calendarDay(new Date(date)) - calendarDay(new Date())) / 86_400_000;
  return new Intl.RelativeTimeFormat(language, { numeric: "auto" }).format(days, "day");
}

/** The months from one day of the API to another, as "Jan 2024 – Dec 2026". */
export function formatMonths(from: string, to: string, language: string) {
  // A day without a time is read as midnight UTC: said in another zone, the 1st could fall in the month before.
  return new Intl.DateTimeFormat(language, { month: "short", year: "numeric", timeZone: "UTC" }).formatRange(
    new Date(from),
    new Date(to),
  );
}
