import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch } from "@/lib/api/client";
import type { UserRole } from "@/lib/validation/user";
import type { UserDTO } from "@/server/dto/user-dto";

const usersKey = ["users"] as const;

export function useUsers() {
  return useQuery({ queryKey: usersKey, queryFn: () => apiGet<UserDTO[]>("/users") });
}

export function useUpdateUserRole() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      apiPatch<UserDTO>(`/users/${userId}`, { role }),
    onSettled: () => client.invalidateQueries({ queryKey: usersKey }),
  });
}

export function useDeleteUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => apiDelete<{ id: string }>(`/users/${userId}`),
    // Owner project ikut berubah, jadi data project juga basi.
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: usersKey }),
        client.invalidateQueries({ queryKey: ["projects"] }),
      ]),
  });
}
