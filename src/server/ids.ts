import { z } from "zod";
import { NotFoundError } from "@/server/errors";

const uuid = z.guid();

// PostgreSQL melempar error untuk ID yang bukan UUID; bagi pemanggil itu sama dengan tidak ada.
export function assertUuid(id: string, notFoundMessage: string) {
  if (!uuid.safeParse(id).success) throw new NotFoundError(notFoundMessage);
}
