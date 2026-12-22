import type { UserWithRole } from "@/server/repositories/user-repository";

// DTO: model Prisma tidak pernah keluar ke client (password_hash tidak pernah muncul).
export type UserDTO = {
  id: string;
  email: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  role: string;
  createdAt: string;
};

export function toUserDto(user: UserWithRole): UserDTO {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    avatarUrl: user.avatarUrl,
    role: user.role.name,
    createdAt: user.createdAt.toISOString(),
  };
}
