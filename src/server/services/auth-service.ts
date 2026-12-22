import bcrypt from "bcryptjs";
import type { LoginInput, RegisterInput } from "@/lib/validation/auth";
import { toUserDto, type UserDTO } from "@/server/dto/user-dto";
import { ConflictError, UnauthorizedError } from "@/server/errors";
import {
  createUser,
  findRoleByName,
  findUserByEmail,
  findUserByUsername,
} from "@/server/repositories/user-repository";

const BCRYPT_COST = 12;

export async function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

// Register akun email/password. Role awal selalu Member.
export async function register(input: RegisterInput): Promise<UserDTO> {
  const [byEmail, byUsername] = await Promise.all([
    findUserByEmail(input.email),
    findUserByUsername(input.username),
  ]);
  if (byEmail) {
    throw new ConflictError("Email sudah terdaftar.", { email: "Email sudah terdaftar." });
  }
  if (byUsername) {
    throw new ConflictError("Username sudah dipakai.", {
      username: "Username sudah dipakai.",
    });
  }

  const memberRole = await findRoleByName("Member");
  if (!memberRole) {
    throw new ConflictError("Role Member belum tersedia — jalankan seed database.");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await createUser({
    email: input.email,
    username: input.username,
    name: input.name,
    passwordHash,
    roleId: memberRole.id,
  });
  return toUserDto(user);
}

// Authorize Credentials untuk NextAuth. Pesan gagal selalu generik — jangan
// bocorkan apakah email terdaftar (IMPLEMENTATION-PLAN §9).
export async function authorizeCredentials(
  input: Pick<LoginInput, "email" | "password">,
): Promise<{ id: string; email: string; name: string; role: string }> {
  const genericMessage = "Email atau password salah.";
  const user = await findUserByEmail(input.email);
  if (!user?.passwordHash) {
    throw new UnauthorizedError(genericMessage);
  }
  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError(genericMessage);
  }
  return { id: user.id, email: user.email, name: user.name, role: user.role.name };
}
