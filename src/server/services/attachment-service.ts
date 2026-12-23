import {
  ATTACHMENT_TOO_LARGE,
  ATTACHMENT_WRONG_TYPE,
  ATTACHMENTS_FULL,
  DOCX_MIME,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS_PER_TASK,
} from "@/lib/validation/attachment";
import { detectAttachmentMime, sanitizeFileName } from "@/server/attachment-file";
import { toAttachmentDto } from "@/server/dto/attachment-dto";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  PayloadTooLargeError,
  ValidationError,
} from "@/server/errors";
import { assertUuid } from "@/server/ids";
import {
  countTaskAttachments,
  createAttachment,
  deleteAttachment,
  findAttachmentById,
} from "@/server/repositories/attachment-repository";
import { assertProjectAccess, canDeleteAttachment } from "@/server/services/authorization-service";
import { findManageableTask, TASK_NOT_FOUND } from "@/server/services/task-service";
import {
  deleteAttachmentFiles,
  fetchAttachment,
  uploadAttachment,
} from "@/server/services/upload-service";
import type { Actor } from "@/server/session";

const ATTACHMENT_NOT_FOUND = "Lampiran tidak ditemukan.";

export async function addAttachment(actor: Actor, taskId: string, file: File) {
  await findManageableTask(actor, taskId);
  if (file.size > MAX_ATTACHMENT_BYTES)
    throw new PayloadTooLargeError(ATTACHMENT_TOO_LARGE, { file: ATTACHMENT_TOO_LARGE });

  const content = Buffer.from(await file.arrayBuffer());
  const originalName = sanitizeFileName(file.name);
  const mimeType = detectAttachmentMime(originalName, content);
  if (!mimeType) throw new ValidationError(ATTACHMENT_WRONG_TYPE, { file: ATTACHMENT_WRONG_TYPE });
  if ((await countTaskAttachments(taskId)) >= MAX_ATTACHMENTS_PER_TASK) {
    throw new ConflictError(ATTACHMENTS_FULL);
  }

  const stored = await uploadAttachment(content, mimeType);
  try {
    const attachment = await createAttachment({
      ...stored,
      taskId,
      uploadedBy: actor.id,
      mimeType,
      sizeBytes: content.length,
      originalName,
    });
    return toAttachmentDto(attachment, true);
  } catch (error) {
    await deleteAttachmentFiles([stored.publicId]);
    // P2003: task dihapus orang lain saat file sedang diunggah.
    if (typeof error === "object" && error && "code" in error && error.code === "P2003") {
      throw new NotFoundError(TASK_NOT_FOUND);
    }
    throw error;
  }
}

export async function openAttachment(actor: Actor, attachmentId: string) {
  const { attachment } = await findAccessibleAttachment(actor, attachmentId);
  return {
    content: await fetchAttachment(attachment.publicId),
    mimeType: attachment.mimeType,
    originalName: attachment.originalName,
    // Browser tidak bisa menampilkan DOCX.
    inline: attachment.mimeType !== DOCX_MIME,
  };
}

export async function removeAttachment(actor: Actor, attachmentId: string) {
  const { attachment, project } = await findAccessibleAttachment(actor, attachmentId);
  if (!canDeleteAttachment(actor, project, attachment)) throw new ForbiddenError();
  if (!(await deleteAttachment(attachmentId))) throw new NotFoundError(ATTACHMENT_NOT_FOUND);
  await deleteAttachmentFiles([attachment.publicId]);
  return { id: attachmentId };
}

async function findAccessibleAttachment(actor: Actor, attachmentId: string) {
  assertUuid(attachmentId, ATTACHMENT_NOT_FOUND);
  const attachment = await findAttachmentById(attachmentId);
  if (!attachment) throw new NotFoundError(ATTACHMENT_NOT_FOUND);
  const project = await assertProjectAccess(actor, attachment.task.projectId);
  return { attachment, project };
}
