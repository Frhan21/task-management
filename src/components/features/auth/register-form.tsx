"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/features/auth/form-field";
import { AuthFormFrame } from "@/components/features/auth/auth-form-frame";
import { apiPost } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { registerSchema, type RegisterInput } from "@/lib/validation/auth";

export function RegisterForm({
  callbackUrl,
  onSwitch,
}: {
  callbackUrl: string;
  onSwitch: () => void;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterInput) => {
    setFormError(null);
    try {
      await apiPost("/auth/register", values);
    } catch (error) {
      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.fields) {
        for (const [field, message] of Object.entries(apiError.fields)) {
          setError(field as keyof RegisterInput, { message });
        }
      }
      // Bila error sudah terpetakan ke field, jangan ulangi pesannya di alert umum.
      setFormError(apiError?.fields ? null : (apiError?.message ?? "Registrasi gagal. Coba lagi."));
      return;
    }

    // Akun baru langsung dibuatkan sesi, supaya tidak perlu mengetik ulang.
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    if (result?.error) {
      setFormError("Akun berhasil dibuat, tetapi gagal masuk. Silakan masuk dengan akun barumu.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <AuthFormFrame
      title="Buat akun"
      switchPrompt="Sudah punya akun?"
      switchLabel="Masuk di sini"
      onSwitch={onSwitch}
      callbackUrl={callbackUrl}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="grid items-start gap-x-4 gap-y-3.5 sm:grid-cols-2"
      >
        <FormField id="name" label="Nama" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Nama lengkap"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            {...register("name")}
          />
        </FormField>

        <FormField id="username" label="Username" error={errors.username?.message}>
          <Input
            id="username"
            autoComplete="username"
            placeholder="tanpa spasi"
            aria-invalid={Boolean(errors.username)}
            aria-describedby={errors.username ? "username-error" : undefined}
            {...register("username")}
          />
        </FormField>

        <div className="sm:col-span-2">
          <FormField id="email" label="Email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nama@perusahaan.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email")}
            />
          </FormField>
        </div>

        <FormField
          id="password"
          label="Password"
          error={errors.password?.message}
          hint="Minimal 8 karakter, berisi huruf dan angka."
        >
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : "password-hint"}
            {...register("password")}
          />
        </FormField>

        <FormField
          id="confirmPassword"
          label="Konfirmasi password"
          error={errors.confirmPassword?.message}
        >
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
            {...register("confirmPassword")}
          />
        </FormField>

        {formError ? (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive sm:col-span-2"
          >
            {formError}
          </p>
        ) : null}

        <Button className="mt-1 sm:col-span-2" type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Mendaftarkan…" : "Buat akun"}
        </Button>
      </form>
    </AuthFormFrame>
  );
}
