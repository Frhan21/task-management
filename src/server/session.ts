import { auth } from "@/server/auth";
import { UnauthorizedError } from "@/server/errors";
import { findUserWithPermissions } from "@/server/repositories/user-repository";

export type Actor = {
  id: string;
  role: string;
  permissions: ReadonlySet<string>;
};

// Role tidak dipercaya dari JWT: perubahan hak akses berlaku pada request berikutnya.
export async function requireActor(): Promise<Actor> {
  const session = await auth();
  if (!session?.user?.id || session.err) throw new UnauthorizedError();

  const user = await findUserWithPermissions(session.user.id);
  if (!user) throw new UnauthorizedError();

  return {
    id: user.id,
    role: user.role.name,
    permissions: new Set(user.role.permissions.map(({ permission }) => permission.name)),
  };
}
