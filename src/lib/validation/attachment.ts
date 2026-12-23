// Aturan lampiran untuk client (umpan balik cepat) dan server (penegakan).
export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;
export const MAX_ATTACHMENTS_PER_TASK = 10;

export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  docx: DOCX_MIME,
};

export const ATTACHMENT_ACCEPT = Object.keys(MIME_BY_EXTENSION)
  .map((extension) => `.${extension}`)
  .join(",");
export const ATTACHMENT_TOO_LARGE = "Ukuran file maksimal 2 MB.";
export const ATTACHMENT_WRONG_TYPE = "File harus berupa PDF, PNG, JPG, atau DOCX.";
export const ATTACHMENTS_FULL = `Maksimal ${MAX_ATTACHMENTS_PER_TASK} lampiran per task.`;

/** Tipe menurut ekstensi; null bila tidak diizinkan. */
export function attachmentMimeFromName(name: string): string | null {
  const extension = /\.([a-z]+)$/i.exec(name)?.[1]?.toLowerCase() ?? "";
  return Object.hasOwn(MIME_BY_EXTENSION, extension) ? MIME_BY_EXTENSION[extension]! : null;
}

/** Alasan file ditolak sebelum dikirim, atau null. */
export function checkAttachment({ name, size }: { name: string; size: number }): string | null {
  if (!attachmentMimeFromName(name)) return ATTACHMENT_WRONG_TYPE;
  return size > MAX_ATTACHMENT_BYTES ? ATTACHMENT_TOO_LARGE : null;
}
