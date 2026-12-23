import { prisma } from "@/server/db";

export async function createAttachment(data: {
  taskId: string;
  uploadedBy: string;
  publicId: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  originalName: string;
}) {
  return prisma.attachment.create({ data });
}

export async function countTaskAttachments(taskId: string) {
  return prisma.attachment.count({ where: { taskId } });
}

export async function findAttachmentById(id: string) {
  return prisma.attachment.findUnique({
    where: { id },
    include: { task: { select: { projectId: true } } },
  });
}

export async function deleteAttachment(id: string) {
  const { count } = await prisma.attachment.deleteMany({ where: { id } });
  return count > 0;
}

/** ID file di Cloudinary milik satu task atau seluruh task sebuah project. */
export async function listAttachmentPublicIds(
  owner: { taskId: string } | { task: { projectId: string } },
) {
  const rows = await prisma.attachment.findMany({ where: owner, select: { publicId: true } });
  return rows.map(({ publicId }) => publicId);
}
