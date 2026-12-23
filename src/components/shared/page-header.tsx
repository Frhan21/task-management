import type { ReactNode } from "react";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string | null;
  action?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 flex-1 basis-64">
        <h1 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.025em] text-balance [overflow-wrap:anywhere] sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-[70ch] [overflow-wrap:anywhere] whitespace-pre-line text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
    </header>
  );
}
