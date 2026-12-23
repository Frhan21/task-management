"use client";

import { useState } from "react";
import { Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { useDeleteUser, useUpdateUserRole, useUsers } from "@/components/features/users/use-users";
import { useCurrentUser } from "@/components/layout/current-user";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState, isAccessError } from "@/components/shared/error-state";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { USER_ROLES, type UserRole } from "@/lib/validation/user";
import type { UserDTO } from "@/server/dto/user-dto";

type PendingAction =
  { type: "role"; user: UserDTO; role: UserRole } | { type: "delete"; user: UserDTO };

export function UserManagement() {
  const currentUser = useCurrentUser();
  const users = useUsers();
  const updateRole = useUpdateUserRole();
  const deleteUser = useDeleteUser();
  const [action, setAction] = useState<PendingAction | null>(null);

  if (users.isPending) {
    return (
      <div role="status" aria-label="Memuat daftar user" className="space-y-3">
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }
  if (!users.data || isAccessError(users.error))
    return <ErrorState error={users.error} onRetry={() => void users.refetch()} />;
  if (users.data.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="Belum ada user"
        description="User muncul di sini setelah mendaftar."
      />
    );
  }

  const mutation = action?.type === "delete" ? deleteUser : updateRole;
  const close = () => {
    setAction(null);
    updateRole.reset();
    deleteUser.reset();
  };
  const confirm = () => {
    if (action?.type === "role") {
      const { user, role } = action;
      updateRole.mutate(
        { userId: user.id, role },
        {
          onSuccess: () => {
            toast.success(`${user.name} sekarang ${role}.`);
            close();
          },
        },
      );
    } else if (action?.type === "delete") {
      const { user } = action;
      deleteUser.mutate(user.id, {
        onSuccess: () => {
          toast.success(`${user.name} dihapus.`);
          close();
        },
      });
    }
  };

  return (
    <>
      <div className="overflow-hidden rounded-2xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-2 sm:px-4">User</TableHead>
              <TableHead className="px-2 sm:px-4">Role</TableHead>
              <TableHead className="px-2 text-right sm:px-4">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.data.map((user) => {
              const isSelf = user.id === currentUser.id;
              return (
                <TableRow key={user.id}>
                  {/* max-w-0 + w-full: nama dan email dipotong agar kolom aksi tetap terlihat di ponsel. */}
                  <TableCell className="w-full max-w-0 px-2 py-3 sm:px-4">
                    <div className="flex items-center gap-3">
                      <div className="hidden sm:block">
                        <UserAvatar name={user.name} avatarUrl={user.avatarUrl} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {user.name}{" "}
                          {isSelf ? (
                            <Badge variant="secondary" className="ml-1">
                              Kamu
                            </Badge>
                          ) : null}
                        </p>
                        <p className="truncate text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-2 py-3 sm:px-4">
                    {isSelf ? (
                      user.role
                    ) : (
                      <Select
                        value={user.role}
                        onValueChange={(role) =>
                          setAction({ type: "role", user, role: role as UserRole })
                        }
                      >
                        <SelectTrigger
                          aria-label={`Role ${user.name}`}
                          className="w-28 data-[size=default]:h-10"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {USER_ROLES.map((role) => (
                            <SelectItem key={role} value={role} className="min-h-10">
                              {role}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </TableCell>
                  <TableCell className="px-2 py-3 text-right sm:px-4">
                    {isSelf ? null : (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus ${user.name}`}
                        onClick={() => setAction({ type: "delete", user })}
                      >
                        <Trash2 aria-hidden className="text-destructive" strokeWidth={1.75} />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={action !== null}
        title={
          action?.type === "delete"
            ? `Hapus ${action.user.name}?`
            : `Ubah role ${action?.user.name ?? ""}?`
        }
        description={
          action?.type === "delete"
            ? "Akun ini dihapus permanen. Project, task, dan lampiran miliknya dialihkan ke kamu; task yang ditugaskan kepadanya menjadi tanpa penanggung jawab."
            : action?.role === "Admin"
              ? "Admin bisa mengelola semua user dan semua project."
              : "Member hanya bisa membuka project yang diikuti."
        }
        confirmLabel={
          action?.type === "delete" ? "Hapus user" : `Jadikan ${action?.role ?? "Member"}`
        }
        destructive={action?.type === "delete"}
        pending={mutation.isPending}
        error={mutation.error}
        onConfirm={confirm}
        onClose={close}
      />
    </>
  );
}
