"use client";

import { useState, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { applyApiError } from "@/lib/api/form-errors";
import { createTaskSchema, TASK_PRIORITIES, type CreateTaskInput } from "@/lib/validation/task";
import type { ProjectMemberDTO } from "@/server/dto/project-dto";
import type { TaskDTO } from "@/server/dto/task-dto";

type TaskFormProps = {
  /** Kosong berarti membuat task baru. */
  task?: TaskDTO;
  members: ProjectMemberDTO[];
  /** Bagian lampiran; hanya ada untuk task yang sudah tersimpan. */
  attachments?: ReactNode;
  onSubmit: (input: CreateTaskInput) => Promise<unknown>;
  onDelete?: () => void;
  onClose: () => void;
};

const emptyToNull = (value: string | null) => value || null;

export function TaskFormDialog({
  open,
  title,
  description,
  ...form
}: TaskFormProps & { open: boolean; title: string; description: string }) {
  // Menutup saat menyimpan akan menyembunyikan kegagalan dari user.
  const [saving, setSaving] = useState(false);
  const save = async (input: CreateTaskInput) => {
    setSaving(true);
    try {
      await form.onSubmit(input);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !saving && form.onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {/* Isi dialog di-unmount saat ditutup, jadi form selalu mulai dari nilai terbaru. */}
        <TaskForm {...form} onSubmit={save} />
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({ task, members, attachments, onSubmit, onDelete, onClose }: TaskFormProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      assigneeId: task?.assigneeId ?? null,
      priority: task?.priority ?? "MEDIUM",
      dueDate: task?.dueDate?.slice(0, 10) ?? null,
    },
  });

  const submit = async (values: CreateTaskInput) => {
    setFormError(null);
    try {
      await onSubmit({ ...values, description: values.description || null });
      onClose();
    } catch (error) {
      setFormError(
        applyApiError(error, setError, [
          "title",
          "description",
          "assigneeId",
          "priority",
          "dueDate",
        ]),
      );
    }
  };

  const fieldProps = (
    name: keyof CreateTaskInput,
    options?: { setValueAs: typeof emptyToNull },
  ) => ({
    id: `task-${name}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `task-${name}-error` : undefined,
    ...register(name, options),
  });

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex min-w-0 flex-col gap-4">
      <FormField id="task-title" label="Judul" error={errors.title?.message}>
        <Input autoComplete="off" {...fieldProps("title")} />
      </FormField>
      <FormField
        id="task-description"
        label="Deskripsi (opsional)"
        error={errors.description?.message}
      >
        <Textarea rows={4} {...fieldProps("description")} />
      </FormField>
      <FormField id="task-assigneeId" label="Penanggung jawab" error={errors.assigneeId?.message}>
        <NativeSelect {...fieldProps("assigneeId", { setValueAs: emptyToNull })}>
          <option value="">Belum ada</option>
          {members.map(({ userId, user }) => (
            <option key={userId} value={userId}>
              {user.name}
            </option>
          ))}
        </NativeSelect>
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField id="task-priority" label="Prioritas" error={errors.priority?.message}>
          <NativeSelect {...fieldProps("priority")}>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </NativeSelect>
        </FormField>
        <FormField id="task-dueDate" label="Tenggat" error={errors.dueDate?.message}>
          <Input type="date" {...fieldProps("dueDate", { setValueAs: emptyToNull })} />
        </FormField>
      </div>
      {attachments}
      {formError ? (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      ) : null}
      <DialogFooter>
        {onDelete ? (
          <Button
            type="button"
            variant="ghost"
            className="text-destructive sm:mr-auto"
            disabled={isSubmitting}
            onClick={onDelete}
          >
            <Trash2 aria-hidden strokeWidth={1.75} />
            Hapus task
          </Button>
        ) : null}
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={onClose}>
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : task ? "Simpan" : "Buat task"}
        </Button>
      </DialogFooter>
    </form>
  );
}
