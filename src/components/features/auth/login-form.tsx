"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import { AuthFormFrame } from "@/components/features/auth/auth-form-frame";
import { loginSchema, type LoginInput } from "@/lib/validation/auth";

// Pesan error OAuth dari query ?error=<kode> (Auth.js redirect ke /login).
const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "Email ini sudah terdaftar dengan metode lain. Masuk dengan email/password terlebih dahulu.",
  AccessDenied: "Email dari penyedia tidak terverifikasi — login ditolak.",
};

export function LoginForm({
  callbackUrl,
  oauthError,
  onSwitch,
}: {
  callbackUrl: string;
  oauthError?: string | null;
  onSwitch: () => void;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setFormError(null);
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    if (result?.error) {
      // Pesan generik: tidak membocorkan apakah email terdaftar.
      setFormError("Email atau password salah.");
      return;
    }
    router.push(callbackUrl);
    router.refresh();
  };

  const alertError =
    formError ??
    (oauthError
      ? (OAUTH_ERROR_MESSAGES[oauthError] ?? "Login dengan penyedia gagal. Coba lagi.")
      : null);

  return (
    <AuthFormFrame
      title="Masuk"
      switchPrompt="Belum punya akun?"
      switchLabel="Daftar di sini"
      onSwitch={onSwitch}
      callbackUrl={callbackUrl}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3.5">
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

        <FormField
          id="password"
          label="Password"
          error={errors.password?.message}
          hint="Pernah masuk dengan Google atau GitHub? Pakai tombolnya di bawah; password lama tidak berlaku lagi."
        >
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Minimal 8 karakter"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : "password-hint"}
            {...register("password")}
          />
        </FormField>

        {alertError ? (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {alertError}
          </p>
        ) : null}

        <Button className="mt-1" type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Memeriksa…" : "Masuk"}
        </Button>
      </form>
    </AuthFormFrame>
  );
}
