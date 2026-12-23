"use client";

// Tombol OAuth aktif (P3): signIn diarahkan ke callbackUrl yang sedang aktif.
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

// Marka brand digambar sendiri: lucide-react tidak lagi menyediakan ikon brand.
function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path
        fill="#EA4335"
        d="M12 5.04c1.62 0 3.07.56 4.21 1.65l3.13-3.13C17.45 1.79 14.96.75 12 .75 7.69.75 3.97 3.2 2.18 6.82l3.65 2.84C6.7 7.06 9.14 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.25 12.26c0-.78-.07-1.53-.2-2.26H12v4.28h6.3c-.27 1.45-1.09 2.68-2.33 3.51l3.63 2.82c2.13-1.97 3.65-4.87 3.65-8.35z"
      />
      <path
        fill="#FBBC05"
        d="M5.83 14.34a6.93 6.93 0 0 1 0-4.68L2.18 6.82a11.26 11.26 0 0 0 0 10.36l3.65-2.84z"
      />
      <path
        fill="#34A853"
        d="M12 23.25c3.04 0 5.6-1 7.46-2.72l-3.63-2.82c-1 .68-2.28 1.08-3.83 1.08-2.86 0-5.3-2.02-6.17-4.62l-3.65 2.84C3.97 20.8 7.69 23.25 12 23.25z"
      />
    </svg>
  );
}

function GithubMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="currentColor">
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.53.1.72-.23.72-.5 0-.25-.01-.9-.01-1.77-2.92.64-3.54-1.41-3.54-1.41-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.06.07 1.61 1.08 1.61 1.08.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.66-1.4-2.33-.27-4.78-1.17-4.78-5.2 0-1.15.41-2.08 1.08-2.82-.11-.26-.47-1.33.1-2.77 0 0 .88-.28 2.88 1.08a10 10 0 0 1 5.24 0c2-1.36 2.88-1.08 2.88-1.08.57 1.44.21 2.51.1 2.77.67.74 1.08 1.67 1.08 2.82 0 4.04-2.45 4.93-4.79 5.19.38.32.71.96.71 1.95 0 1.4-.01 2.53-.01 2.88 0 .28.19.61.73.5A10.51 10.51 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5z" />
    </svg>
  );
}

export function OAuthButtons({ callbackUrl }: { callbackUrl: string }) {
  return (
    <div className="@container" role="group" aria-label="Masuk dengan penyedia lain">
      <div className="grid gap-2 @min-[17rem]:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          aria-label="Lanjut dengan Google"
          onClick={() => void signIn("google", { callbackUrl })}
        >
          <GoogleMark />
          Google
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          aria-label="Lanjut dengan GitHub"
          onClick={() => void signIn("github", { callbackUrl })}
        >
          <GithubMark />
          GitHub
        </Button>
      </div>
    </div>
  );
}
