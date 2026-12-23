"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Textarea } from "@/components/ui/textarea";
import { applyApiError } from "@/lib/api/form-errors";
import { createProjectSchema, type CreateProjectInput } from "@/lib/validation/project";

type ProjectFormProps = {
  initial?: { name: string; description: string | null };
  submitLabel: string;
  onSubmit: (input: CreateProjectInput) => Promise<unknown>;
  onClose: () => void;
};

export function ProjectFormDialog({
  open,
  title,
  description,
  ...form
}: ProjectFormProps & { open: boolean; title: string; description: string }) {
  // Menutup saat menyimpan akan menyembunyikan kegagalan dari user.
  const [saving, setSaving] = useState(false);
  const save = async (input: CreateProjectInput) => {
    setSaving(true);
    try {
      await form.onSubmit(input);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !saving && form.onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {/* Isi dialog di-unmount saat ditutup, jadi form selalu mulai dari nilai terbaru. */}
        <ProjectForm {...form} onSubmit={save} />
      </DialogContent>
    </Dialog>
  );
}

function ProjectForm({ initial, submitLabel, onSubmit, onClose }: ProjectFormProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: initial?.name ?? "", description: initial?.description ?? "" },
  });

  const submit = async (values: CreateProjectInput) => {
    setFormError(null);
    try {
      await onSubmit({ name: values.name, description: values.description || null });
      onClose();
    } catch (error) {
      setFormError(applyApiError(error, setError, ["name", "description"]));
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-4">
      <FormField id="project-name" label="Nama project" error={errors.name?.message}>
        <Input
          id="project-name"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "project-name-error" : undefined}
          {...register("name")}
        />
      </FormField>
      <FormField
        id="project-description"
        label="Deskripsi (opsional)"
        error={errors.description?.message}
      >
        <Textarea
          id="project-description"
          rows={3}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "project-description-error" : undefined}
          {...register("description")}
        />
      </FormField>
      {formError ? (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      ) : null}
      <DialogFooter>
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={onClose}>
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
