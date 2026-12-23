"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserMinus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAddMember, useRemoveMember } from "@/components/features/projects/use-projects";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { FormField } from "@/components/shared/form-field";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { applyApiError } from "@/lib/api/form-errors";
import { addMemberSchema, type AddMemberInput } from "@/lib/validation/project";
import type { ProjectMemberDTO } from "@/server/dto/project-dto";

export function ProjectMembers({
  projectId,
  members,
  canManage,
}: {
  projectId: string;
  members: ProjectMemberDTO[];
  canManage: boolean;
}) {
  const removeMember = useRemoveMember(projectId);
  const [removing, setRemoving] = useState<ProjectMemberDTO | null>(null);
  const closeRemove = () => {
    setRemoving(null);
    removeMember.reset();
  };

  return (
    <section aria-labelledby="members-heading" className="mt-10 max-w-2xl">
      <h2 id="members-heading" className="mb-3 font-heading text-lg font-semibold tracking-tight">
        Anggota ({members.length})
      </h2>
      {canManage ? <AddMemberForm projectId={projectId} /> : null}
      <ul className="divide-y rounded-2xl border bg-card">
        {members.map((member) => (
          <li key={member.id} className="flex min-h-16 items-center gap-3 px-4 py-2">
            <UserAvatar name={member.user.name} avatarUrl={member.user.avatarUrl} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium">{member.user.name}</p>
              <p className="truncate text-muted-foreground">{member.user.email}</p>
            </div>
            {member.role === "OWNER" ? (
              <Badge variant="secondary">Owner</Badge>
            ) : canManage ? (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Hapus ${member.user.name} dari project`}
                onClick={() => setRemoving(member)}
              >
                <UserMinus aria-hidden className="text-destructive" strokeWidth={1.75} />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={removing !== null}
        title={`Hapus ${removing?.user.name ?? ""} dari project?`}
        description="Ia tidak bisa lagi membuka project ini. Task yang ditugaskan kepadanya menjadi tanpa penanggung jawab."
        confirmLabel="Hapus anggota"
        destructive
        pending={removeMember.isPending}
        error={removeMember.error}
        onConfirm={() => {
          if (!removing) return;
          removeMember.mutate(removing.userId, {
            onSuccess: () => {
              toast.success(`${removing.user.name} dihapus dari project.`);
              closeRemove();
            },
          });
        }}
        onClose={closeRemove}
      />
    </section>
  );
}

function AddMemberForm({ projectId }: { projectId: string }) {
  const addMember = useAddMember(projectId);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AddMemberInput>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { email: "" },
  });

  const submit = async (values: AddMemberInput) => {
    setFormError(null);
    try {
      const member = await addMember.mutateAsync(values);
      toast.success(`${member.user.name} ditambahkan.`);
      reset();
    } catch (error) {
      setFormError(applyApiError(error, setError, ["email"]));
    }
  };

  return (
    <form
      onSubmit={handleSubmit(submit)}
      noValidate
      className="mb-4 flex flex-wrap items-start gap-3"
    >
      <div className="min-w-0 flex-1 basis-60">
        <FormField
          id="member-email"
          label="Email anggota"
          error={errors.email?.message ?? formError ?? undefined}
          hint="User harus sudah punya akun."
        >
          <Input
            id="member-email"
            type="email"
            autoComplete="off"
            placeholder="nama@perusahaan.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={
              errors.email || formError ? "member-email-error" : "member-email-hint"
            }
            {...register("email")}
          />
        </FormField>
      </div>
      <Button type="submit" className="mt-5" disabled={isSubmitting}>
        {isSubmitting ? "Menambahkan…" : "Tambah anggota"}
      </Button>
    </form>
  );
}
