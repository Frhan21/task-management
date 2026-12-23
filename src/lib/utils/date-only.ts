// Kolom due_date bertipe `date` (tengah malam UTC). Di API tanggal ini dikirim sebagai
// "YYYY-MM-DD"; "hari ini" dihitung di zona waktu tim.

/** Tanggal tanpa jam, format "YYYY-MM-DD". */
export type DateOnly = string;

export const TEAM_TIME_ZONE = "Asia/Jakarta";
export const DAY_MS = 86_400_000;

/** "YYYY-MM-DD" → Date tengah malam UTC, sebanding langsung dengan kolom `date`. */
export function fromDateOnly(ymd: DateOnly) {
  return new Date(`${ymd}T00:00:00.000Z`);
}

export function toDateOnly(date: Date): DateOnly {
  return date.toISOString().slice(0, 10);
}

export function todayDateOnly(now: Date = new Date()) {
  return fromDateOnly(new Intl.DateTimeFormat("en-CA", { timeZone: TEAM_TIME_ZONE }).format(now));
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY_MS);
}

export function daysBetween(from: DateOnly, to: DateOnly) {
  return Math.round((fromDateOnly(to).getTime() - fromDateOnly(from).getTime()) / DAY_MS);
}
