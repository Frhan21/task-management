import { fromDateOnly, type DateOnly } from "@/lib/utils/date-only";

// Tanggal dashboard dibaca sebagai UTC agar tidak bergeser oleh zona waktu browser.
const weekdayShort = new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export const formatWeekday = (ymd: DateOnly) =>
  weekdayShort.format(fromDateOnly(ymd)).replace(".", "");
export const formatFullDate = (ymd: DateOnly) => fullDate.format(fromDateOnly(ymd));
export const formatShortDate = (ymd: DateOnly) => shortDate.format(fromDateOnly(ymd));

export function relativeDue(days: number) {
  if (days < 0) return `Lewat ${-days} hari`;
  if (days === 0) return "Hari ini";
  if (days === 1) return "Besok";
  return `${days} hari lagi`;
}
