// due_date bertipe `date` dan tiba sebagai tengah malam UTC. Memakai zona waktu lokal akan
// menggeser tanggalnya di wilayah sebelah barat UTC.
const dateOnly = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDateOnly(iso: string) {
  return dateOnly.format(new Date(iso));
}
