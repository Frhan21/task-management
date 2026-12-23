// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/server/services/upload-service", () => ({
  uploadAttachment: vi.fn(),
  fetchAttachment: vi.fn(),
  deleteAttachmentFiles: vi.fn(),
}));

import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS_PER_TASK } from "@/lib/validation/attachment";
import { prisma } from "@/server/db";
import { createProjectWithOwner } from "@/server/repositories/project-repository";
import { deleteUsersByEmailPrefix, findRoleByName } from "@/server/repositories/user-repository";
import {
  addAttachment,
  openAttachment,
  removeAttachment,
} from "@/server/services/attachment-service";
import { deleteProject } from "@/server/services/project-service";
import { createTask, deleteTask, listTasks } from "@/server/services/task-service";
import {
  deleteAttachmentFiles,
  fetchAttachment,
  uploadAttachment,
} from "@/server/services/upload-service";
import type { Actor } from "@/server/session";

const PREFIX = `test_lampiran_${Date.now().toString(36)}`;
const pdf = (name = "laporan.pdf", content: BlobPart = "%PDF-1.7") => new File([content], name);
let owner: Actor;
let member: Actor;
let uploader: Actor;
let outsider: Actor;
let admin: Actor;
let projectId = "";
let counter = 0;

async function createProject(name: string) {
  const { id } = await createProjectWithOwner({ name: `${PREFIX}${name}`, ownerId: owner.id });
  await prisma.projectMember.createMany({
    data: [member, uploader].map(({ id: userId }) => ({ projectId: id, userId, role: "MEMBER" })),
  });
  return id;
}
const newTask = async (project = projectId) =>
  (await createTask(owner, project, { title: "x" })).id;

beforeAll(async () => {
  const role = await findRoleByName("Member");
  if (!role) throw new Error("Role Member belum di-seed.");
  const actors = await Promise.all(
    ["owner", "anggota", "pengunggah", "luar"].map(async (name): Promise<Actor> => {
      const username = `${PREFIX}_${name}`;
      const { id } = await prisma.user.create({
        data: { username, email: `${username}@integration.test`, name, roleId: role.id },
      });
      return { id, role: "Member", permissions: new Set(["task:manage"]) };
    }),
  );
  [owner, member, uploader, outsider] = actors as [Actor, Actor, Actor, Actor];
  admin = { ...outsider, role: "Admin", permissions: new Set(["task:manage", "project:manage"]) };
  projectId = await createProject("utama");
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(uploadAttachment).mockImplementation(async () => {
    const publicId = `palsu/${++counter}`;
    return { publicId, url: `https://cdn.test/${publicId}` };
  });
});

afterAll(async () => {
  await prisma.project.deleteMany({ where: { name: { startsWith: PREFIX } } });
  await deleteUsersByEmailPrefix(PREFIX);
});

describe("lampiran (integrasi DB)", () => {
  it("unggah tampil di daftar task tanpa membocorkan lokasi file", async () => {
    const taskId = await newTask();
    const added = await addAttachment(uploader, taskId, pdf("folder/laporan.pdf"));
    expect(added).toMatchObject({
      originalName: "laporan.pdf",
      mimeType: "application/pdf",
      sizeBytes: 8,
      canDelete: true,
    });
    const seenBy = async (actor: Actor) =>
      (await listTasks(actor, projectId, {})).find(({ id }) => id === taskId)!.attachments;
    expect(await seenBy(member)).toEqual([{ ...added, canDelete: false }]);
    for (const actor of [owner, admin]) expect(await seenBy(actor)).toEqual([added]);
    expect(JSON.stringify(await seenBy(owner))).not.toContain("palsu");
  });

  it("menolak file dan pengguna yang tidak sah sebelum mengunggah", async () => {
    const taskId = await newTask();
    const big = new Uint8Array(MAX_ATTACHMENT_BYTES + 1);
    await expect(addAttachment(owner, taskId, pdf("a.pdf", big))).rejects.toMatchObject({
      status: 413,
      code: "PAYLOAD_TOO_LARGE",
    });
    for (const file of [pdf("a.exe"), pdf("a.pdf", "MZ")]) {
      await expect(addAttachment(owner, taskId, file)).rejects.toMatchObject({ status: 400 });
    }
    await expect(addAttachment(outsider, taskId, pdf())).rejects.toMatchObject({ status: 403 });
    await expect(
      addAttachment({ ...owner, permissions: new Set() }, taskId, pdf()),
    ).rejects.toMatchObject({ status: 403 });
    await expect(addAttachment(owner, "bukan-uuid", pdf())).rejects.toMatchObject({ status: 404 });
    expect(uploadAttachment).not.toHaveBeenCalled();
  });

  it("lampiran ke-11 ditolak", async () => {
    const taskId = await newTask();
    await prisma.attachment.createMany({
      data: Array.from({ length: MAX_ATTACHMENTS_PER_TASK }, () => ({
        taskId,
        uploadedBy: owner.id,
        publicId: "palsu/penuh",
        url: "https://cdn.test/penuh",
        mimeType: "application/pdf",
        sizeBytes: 1,
        originalName: "a.pdf",
      })),
    });
    await expect(addAttachment(owner, taskId, pdf())).rejects.toMatchObject({ status: 409 });
    expect(uploadAttachment).not.toHaveBeenCalled();
  });

  it("task dihapus saat file diunggah → 404 dan file dibersihkan", async () => {
    const taskId = await newTask();
    vi.mocked(uploadAttachment).mockImplementationOnce(async () => {
      await prisma.task.delete({ where: { id: taskId } });
      return { publicId: "palsu/yatim", url: "https://cdn.test/yatim" };
    });
    await expect(addAttachment(owner, taskId, pdf())).rejects.toMatchObject({ status: 404 });
    expect(deleteAttachmentFiles).toHaveBeenCalledWith(["palsu/yatim"]);
  });

  it("buka: hanya yang punya akses project; DOCX selalu diunduh", async () => {
    const taskId = await newTask();
    const { id } = await addAttachment(uploader, taskId, pdf());
    const docx = await addAttachment(
      uploader,
      taskId,
      pdf("a.docx", "PK\x03\x04[Content_Types].xml word/document.xml"),
    );
    vi.mocked(fetchAttachment).mockResolvedValue(new ArrayBuffer(1));
    await expect(openAttachment(outsider, id)).rejects.toMatchObject({ status: 403 });
    await expect(openAttachment(member, "bukan-uuid")).rejects.toMatchObject({ status: 404 });
    expect(fetchAttachment).not.toHaveBeenCalled();
    expect(await openAttachment(member, id)).toMatchObject({
      originalName: "laporan.pdf",
      inline: true,
    });
    expect(await openAttachment(member, docx.id)).toMatchObject({ inline: false });
  });

  it("hapus: pengunggah, owner, dan Admin boleh; anggota lain dan mantan anggota tidak", async () => {
    const project = await createProject("hapus");
    const taskId = await newTask(project);
    const ids: string[] = [];
    for (let i = 0; i < 4; i++) ids.push((await addAttachment(uploader, taskId, pdf())).id);

    await expect(removeAttachment(member, ids[0]!)).rejects.toMatchObject({ status: 403 });
    expect(deleteAttachmentFiles).not.toHaveBeenCalled();
    for (const [index, actor] of [uploader, owner, admin].entries()) {
      expect(await removeAttachment(actor, ids[index]!)).toEqual({ id: ids[index] });
    }
    expect(deleteAttachmentFiles).toHaveBeenCalledTimes(3);
    await expect(removeAttachment(owner, ids[0]!)).rejects.toMatchObject({ status: 404 });

    await prisma.projectMember.deleteMany({ where: { projectId: project, userId: uploader.id } });
    await expect(removeAttachment(uploader, ids[3]!)).rejects.toMatchObject({ status: 403 });
  });

  it("hapus task dan project ikut menghapus filenya saja", async () => {
    const project = await createProject("bersih");
    const [first, second] = [await newTask(project), await newTask(project)];
    await addAttachment(owner, first, pdf());
    const firstFile = `palsu/${counter}`;
    await addAttachment(owner, second, pdf());
    const secondFile = `palsu/${counter}`;

    await deleteTask(owner, first);
    expect(deleteAttachmentFiles).toHaveBeenLastCalledWith([firstFile]);
    await deleteProject(owner, project);
    expect(deleteAttachmentFiles).toHaveBeenLastCalledWith([secondFile]);
  });
});
