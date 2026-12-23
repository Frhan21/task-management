// @vitest-environment node
import { describe, expect, it } from "vitest";
import { checkAttachment, DOCX_MIME, MAX_ATTACHMENT_BYTES } from "@/lib/validation/attachment";
import {
  contentDisposition,
  detectAttachmentMime,
  sanitizeFileName,
} from "@/server/attachment-file";

const bytes = (text: string) => Buffer.from(text, "latin1");
const PDF = bytes("%PDF-1.7\n");
const ZIP = "PK\x03\x04";
const DOCX = bytes(`${ZIP}[Content_Types].xml ${ZIP}word/document.xml`);

describe("detectAttachmentMime", () => {
  it.each([
    ["a.pdf", PDF, "application/pdf"],
    ["a.PNG", bytes("\x89PNG\r\n\x1a\n"), "image/png"],
    ["a.jpg", bytes("\xff\xd8\xff\xe0"), "image/jpeg"],
    ["a.jpeg", bytes("\xff\xd8\xff\xe0"), "image/jpeg"],
    ["a.docx", DOCX, DOCX_MIME],
    ["exe diganti nama.pdf", bytes("MZ\x90\x00"), null],
    ["zip biasa.docx", bytes(`${ZIP}catatan.txt`), null],
    ["pdf.png", PDF, null],
    ["a.exe", PDF, null],
    ["a.constructor", PDF, null],
    ["tanpa-ekstensi", PDF, null],
    ["kosong.pdf", bytes(""), null],
  ])("%s", (name, content, expected) => {
    expect(detectAttachmentMime(name, content)).toBe(expected);
  });
});

it("checkAttachment: tepat 2 MB diterima, lebih satu byte ditolak", () => {
  expect(checkAttachment({ name: "a.pdf", size: MAX_ATTACHMENT_BYTES })).toBeNull();
  expect(checkAttachment({ name: "a.pdf", size: MAX_ATTACHMENT_BYTES + 1 })).toMatch("2 MB");
  expect(checkAttachment({ name: "a.exe", size: 1 })).toMatch("PDF");
});

it.each([
  ["../../etc/laporan.pdf", "laporan.pdf"],
  ["C:\\fakepath\\laporan.pdf", "laporan.pdf"],
  ["lap\u202eoran\r\n\u0000.pdf", "laporan.pdf"],
  [".pdf", "lampiran.pdf"],
  ["Résumé 📄.pdf", "Résumé 📄.pdf"],
])("sanitizeFileName %j", (input, expected) => {
  expect(sanitizeFileName(input)).toBe(expected);
});

it("nama panjang dipotong tanpa kehilangan ekstensi", () => {
  expect(sanitizeFileName(`${"a".repeat(500)}.docx`)).toMatch(/^a{195}\.docx$/);
});

it("contentDisposition aman untuk tanda kutip dan non-ASCII", () => {
  expect(contentDisposition(`Ré"s (1).pdf`, true)).toBe(
    `inline; filename="R__s (1).pdf"; filename*=UTF-8''R%C3%A9%22s%20%281%29.pdf`,
  );
  expect(contentDisposition("a.docx", false)).toMatch(/^attachment;/);
});
