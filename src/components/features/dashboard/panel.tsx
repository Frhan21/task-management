import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Panel dashboard: putih, radius besar, judul di kiri dan aksi opsional di kanan.
export function Panel({
  id,
  title,
  action,
  className,
  children,
}: {
  id: string;
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col rounded-2xl border bg-card p-5", className)}
    >
      <header className="mb-4 flex min-h-9 items-center justify-between gap-3">
        <h2 id={id} className="text-base font-semibold tracking-tight">
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}
