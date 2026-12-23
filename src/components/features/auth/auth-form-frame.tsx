import type { ReactNode } from "react";
import { OAuthButtons } from "@/components/features/auth/oauth-buttons";

export function AuthFormFrame({
  title,
  switchPrompt,
  switchLabel,
  onSwitch,
  callbackUrl,
  children,
}: {
  title: string;
  switchPrompt: string;
  switchLabel: string;
  onSwitch: () => void;
  callbackUrl: string;
  children: ReactNode;
}) {
  return (
    <div className="w-full min-w-0">
      <header>
        <h1
          data-auth-heading
          tabIndex={-1}
          className="font-heading text-3xl leading-9 font-semibold tracking-[-0.025em]"
        >
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {switchPrompt}{" "}
          <button
            type="button"
            onClick={onSwitch}
            className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {switchLabel}
          </button>
        </p>
      </header>

      <div className="mt-5">{children}</div>

      <div className="my-4 flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">atau</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <OAuthButtons callbackUrl={callbackUrl} />
    </div>
  );
}
