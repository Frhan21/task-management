import { canMoveTask, statusLabel } from "@/lib/task-status";
import type {
  CreateTaskInput,
  MoveTaskInput,
  TaskFilters,
  UpdateTaskInput,
} from "@/lib/validation/task";
import { toTaskDto } from "@/server/dto/task-dto";
import { ConflictError, NotFoundError, ValidationError } from "@/server/errors";
import { assertUuid } from "@/server/ids";
import { findMembership } from "@/server/repositories/project-member-repository";
import {
  createTask as createTaskRecord,
  deleteTask as deleteTaskRecord,
  findTaskById,
  listProjectTasks,
  moveTask as moveTaskRecord,
  updateTask as updateTaskRecord,
} from "@/server/repositories/tasks-repository";
import { assertPermission, assertProjectAccess } from "@/server/services/authorization-service";
import type { Actor } from "@/server/session";

const TASK_NOT_FOUND = "Task tidak ditemukan.";

export async function listTasks(actor: Actor, projectId: string, filters: TaskFilters) {
  assertUuid(projectId, "Project tidak ditemukan.");
  // Paralel demi latensi; hasilnya hanya keluar bila pemeriksaan akses lolos.
  const [, tasks] = await Promise.all([
    assertProjectAccess(actor, projectId),
    listProjectTasks(projectId, filters),
  ]);
  return tasks.map(toTaskDto);
}

export async function createTask(actor: Actor, projectId: string, input: CreateTaskInput) {
  assertPermission(actor, "task:manage");
  await assertProjectAccess(actor, projectId);
  await assertAssignee(projectId, input.assigneeId);
  return toTaskDto(await createTaskRecord(projectId, actor.id, input));
}

export async function updateTask(actor: Actor, taskId: string, input: UpdateTaskInput) {
  const { projectId } = await findManageableTask(actor, taskId);
  await assertAssignee(projectId, input.assigneeId);
  const task = await updateTaskRecord(taskId, input);
  if (!task) throw new NotFoundError(TASK_NOT_FOUND);
  return toTaskDto(task);
}

export async function moveTask(actor: Actor, taskId: string, { from, status }: MoveTaskInput) {
  const task = await findManageableTask(actor, taskId);
  const stale = () => new ConflictError("Status task sudah diubah orang lain.");
  if (task.status !== from) throw stale();
  if (!canMoveTask(from, status, actor.permissions.has("project:manage"))) {
    const message = `Task tidak bisa dipindahkan dari ${statusLabel(from)} ke ${statusLabel(status)}.`;
    throw new ValidationError(message, { status: message });
  }
  const moved = await moveTaskRecord(task, from, status);
  if (!moved) throw stale();
  return toTaskDto(moved);
}

export async function deleteTask(actor: Actor, taskId: string) {
  await findManageableTask(actor, taskId);
  if (!(await deleteTaskRecord(taskId))) throw new NotFoundError(TASK_NOT_FOUND);
  return { id: taskId };
}

async function findManageableTask(actor: Actor, taskId: string) {
  assertPermission(actor, "task:manage");
  assertUuid(taskId, TASK_NOT_FOUND);
  const task = await findTaskById(taskId);
  if (!task) throw new NotFoundError(TASK_NOT_FOUND);
  await assertProjectAccess(actor, task.projectId);
  return task;
}

async function assertAssignee(projectId: string, assigneeId: string | null | undefined) {
  if (!assigneeId || (await findMembership(projectId, assigneeId))) return;
  const message = "Penanggung jawab harus anggota project.";
  throw new ValidationError(message, { assigneeId: message });
}
