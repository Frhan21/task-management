import type { UpdateUserRoleInput } from "@/lib/validation/user";
import { toUserDto } from "@/server/dto/user-dto";
import { ConflictError, ForbiddenError, NotFoundError } from "@/server/errors";
import { assertUuid } from "@/server/ids";
import {
  deleteUserAndReassign,
  findRoleByName,
  findUserById,
  listUsers as listUserRecords,
  updateUserRole as updateUserRoleRecord,
} from "@/server/repositories/user-repository";
import { assertPermission } from "@/server/services/authorization-service";
import type { Actor } from "@/server/session";

const USER_NOT_FOUND = "User tidak ditemukan.";

export async function listUsers(actor: Actor) {
  assertPermission(actor, "user:manage");
  return (await listUserRecords()).map(toUserDto);
}

export async function updateUserRole(actor: Actor, userId: string, input: UpdateUserRoleInput) {
  await assertManageableUser(actor, userId, "Kamu tidak bisa mengubah role akunmu sendiri.");
  const role = await findRoleByName(input.role);
  if (!role) throw new ConflictError(`Role ${input.role} belum tersedia — jalankan seed database.`);
  return toUserDto(
    await updateUserRoleRecord(userId, role.id, actor.id).catch(translateWriteError),
  );
}

// Data kerja tim tidak ikut hilang: project, task, dan lampiran beralih ke Admin penghapus.
export async function deleteUser(actor: Actor, userId: string) {
  await assertManageableUser(actor, userId, "Kamu tidak bisa menghapus akunmu sendiri.");
  await deleteUserAndReassign(userId, actor.id).catch(translateWriteError);
  return { id: userId };
}

// Perubahan bersamaan: user keburu dihapus, atau membuat data baru saat sedang dihapus.
function translateWriteError(error: unknown): never {
  const code = typeof error === "object" && error !== null && "code" in error ? error.code : null;
  if (code === "P2025") throw new NotFoundError(USER_NOT_FOUND);
  if (code === "P2003") throw new ConflictError("Data user baru saja berubah. Coba lagi.");
  throw error;
}

// Larangan terhadap diri sendiri menjaga agar selalu ada Admin yang tersisa.
async function assertManageableUser(actor: Actor, userId: string, selfMessage: string) {
  assertPermission(actor, "user:manage");
  assertUuid(userId, USER_NOT_FOUND);
  if (userId === actor.id) throw new ForbiddenError(selfMessage);
  if (!(await findUserById(userId))) throw new NotFoundError(USER_NOT_FOUND);
}
