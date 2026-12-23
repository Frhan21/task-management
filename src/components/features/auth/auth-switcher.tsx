"use client";

import { useEffect, useRef, useState } from "react";
import { LoginForm } from "@/components/features/auth/login-form";
import { RegisterForm } from "@/components/features/auth/register-form";
import { safeCallbackUrl } from "@/lib/utils/safe-callback-url";

export type AuthMode = "login" | "register";
type Direction = "forward" | "back";
const AUTH_EXIT_MS = 160;

function readAuthParams() {
  if (typeof window === "undefined") {
    return { callbackUrl: "/dashboard", oauthError: null as string | null };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    callbackUrl: safeCallbackUrl(params.get("callbackUrl"), window.location.origin),
    // Auth.js me-redirect ke /login?error=<kode> saat alur OAuth gagal.
    oauthError: params.get("error"),
  };
}

export function AuthSwitcher({ initialMode }: { initialMode: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [direction, setDirection] = useState<Direction | null>(null);
  const [leaving, setLeaving] = useState(false);
  // Lazy initializer: dibaca sekali di client, tidak dirender ke DOM sehingga
  // aman terhadap hydration (SSR tidak punya window).
  const [{ callbackUrl, oauthError }] = useState(readAuthParams);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | undefined>(undefined);
  const focusOnSwitch = useRef(false);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  useEffect(() => {
    if (!focusOnSwitch.current || leaving) return;
    focusOnSwitch.current = false;
    containerRef.current?.querySelector<HTMLElement>("[data-auth-heading]")?.focus();
  }, [mode, leaving]);

  const switchTo = (target: AuthMode) => {
    if (leaving || target === mode) return;
    setDirection(target === "register" ? "forward" : "back");
    window.history.replaceState(null, "", `/${target}${window.location.search}`);

    const showTarget = () => {
      focusOnSwitch.current = true;
      setMode(target);
      setLeaving(false);
    };

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      showTarget();
    } else {
      setLeaving(true);
      timeoutRef.current = window.setTimeout(showTarget, AUTH_EXIT_MS);
    }
  };

  return (
    <div ref={containerRef} className="w-full max-w-sm">
      <div
        key={mode}
        className={direction ? `auth-panel-${leaving ? "out" : "in"}-${direction}` : undefined}
        inert={leaving}
      >
        {mode === "login" ? (
          <LoginForm
            callbackUrl={callbackUrl}
            oauthError={oauthError}
            onSwitch={() => switchTo("register")}
          />
        ) : (
          <RegisterForm callbackUrl={callbackUrl} onSwitch={() => switchTo("login")} />
        )}
      </div>
    </div>
  );
}
