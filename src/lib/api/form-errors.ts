import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toApiError } from "@/lib/api/errors";

// Petakan error API ke field form. Mengembalikan pesan umum hanya bila tidak ada field yang
// cocok, supaya pesan tidak tampil dua kali (DESIGN-SYSTEM §7).
export function applyApiError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldNames: Path<T>[],
): string | null {
  const { fields, message } = toApiError(error);
  const matched = fieldNames.filter((name) => fields?.[name]);
  matched.forEach((name, index) =>
    setError(name, { message: fields?.[name] }, { shouldFocus: index === 0 }),
  );
  return matched.length > 0 ? null : message;
}
