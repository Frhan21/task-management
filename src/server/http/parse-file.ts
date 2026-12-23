import { ATTACHMENT_TOO_LARGE, MAX_ATTACHMENT_BYTES } from "@/lib/validation/attachment";
import { PayloadTooLargeError, ValidationError } from "@/server/errors";

// Ruang untuk pembatas dan header multipart di luar isi file.
const MULTIPART_OVERHEAD = 16 * 1024;

export async function parseFile(request: Request): Promise<File> {
  // Ditolak sebelum body dibaca; ukuran sebenarnya tetap dicek di service.
  if (Number(request.headers.get("content-length")) > MAX_ATTACHMENT_BYTES + MULTIPART_OVERHEAD) {
    throw new PayloadTooLargeError(ATTACHMENT_TOO_LARGE, { file: ATTACHMENT_TOO_LARGE });
  }
  const form = await request.formData().catch(() => {
    throw new ValidationError("Body harus berupa multipart/form-data.");
  });
  const file = form.get("file");
  if (!(file instanceof File)) {
    throw new ValidationError("Data tidak valid.", { file: "File wajib dipilih." });
  }
  return file;
}
