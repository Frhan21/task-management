import type { Attachment } from "@/generated/prisma/client";

// Tanpa url dan publicId: file hanya dibuka lewat API kita, yang mengecek akses.
export type AttachmentDTO = {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
  canDelete: boolean;
};

export function toAttachmentDto(attachment: Attachment, canDelete: boolean): AttachmentDTO {
  return {
    id: attachment.id,
    originalName: attachment.originalName,
    mimeType: attachment.mimeType,
    sizeBytes: attachment.sizeBytes,
    createdAt: attachment.createdAt.toISOString(),
    canDelete,
  };
}
