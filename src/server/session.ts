import { auth } from "@/server/auth";
import { toUserDto, type UserDTO } from "@/server/dto/user-dto";
import { UnauthorizedError } from "@/server/errors";
import { findUserWithPermissions } from "@/server/repositories/user-repository";

export type Actor = {
  id: string;
  role: string;
  permissions: ReadonlySet<string>;
};

export type CurrentUserDTO = UserDTO & { permissions: string[] };

// Role tidak dipercaya dari JWT: perubahan hak akses berlaku pada request berikutnya.
async function loadSessionUser() {
  const session = await auth();
  if (!session?.user?.id || session.err) throw new UnauthorizedError();

  const user = await findUserWithPermissions(session.user.id);
  if (!user) throw new UnauthorizedError();
  return { user, permissions: user.role.permissions.map(({ permission }) => permission.name) };
}

export async function requireActor(): Promise<Actor> {
  const { user, permissions } = await loadSessionUser();
  return { id: user.id, role: user.role.name, permissions: new Set(permissions) };
}

export async function getCurrentUser(): Promise<CurrentUserDTO> {
  const { user, permissions } = await loadSessionUser();
  return { ...toUserDto(user), permissions };
}
