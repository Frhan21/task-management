import { attachmentMimeFromName, DOCX_MIME } from "@/lib/validation/attachment";

const MAX_NAME_LENGTH = 200;

const startsWith = (content: Buffer, bytes: number[]) =>
  content.subarray(0, bytes.length).equals(Buffer.from(bytes));

function sniffMime(content: Buffer): string | null {
  if (startsWith(content, [0x25, 0x50, 0x44, 0x46, 0x2d])) return "application/pdf";
  if (startsWith(content, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (startsWith(content, [0xff, 0xd8, 0xff])) return "image/jpeg";
  // DOCX adalah ZIP; nama entri di dalam ZIP tidak dikompresi.
  if (
    startsWith(content, [0x50, 0x4b, 0x03, 0x04]) &&
    content.includes("[Content_Types].xml") &&
    content.includes("word/")
  ) {
    return DOCX_MIME;
  }
  return null;
}

/** Tipe file menurut isinya; null bila tidak diizinkan atau berbeda dari ekstensinya. */
export function detectAttachmentMime(name: string, content: Buffer): string | null {
  const mime = sniffMime(content);
  return mime !== null && mime === attachmentMimeFromName(name) ? mime : null;
}

/** Buang path serta karakter kontrol dan pengubah arah teks, yang bisa menyamarkan ekstensi. */
export function sanitizeFileName(name: string): string {
  const base = (name.split(/[\\/]/).pop() ?? "").replace(/[\p{Cc}\p{Cf}\p{Cs}]/gu, "").trim();
  const dot = base.lastIndexOf(".");
  const stem = base.slice(0, dot).trim() || "lampiran";
  const extension = base.slice(dot);
  return Array.from(stem)
    .slice(0, MAX_NAME_LENGTH - extension.length)
    .join("")
    .concat(extension);
}

/** Header Content-Disposition; nama non-ASCII dikirim lewat filename* (RFC 6266). */
export function contentDisposition(name: string, inline: boolean): string {
  const fallback = name.replace(/[^\x20-\x7e]|["\\%]/g, "_");
  const encoded = encodeURIComponent(name).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `${inline ? "inline" : "attachment"}; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}
