import { Skeleton } from "@/components/ui/skeleton";

export function ShellSkeleton() {
  return (
    <div className="min-h-dvh lg:pl-60" role="status" aria-label="Memuat halaman">
      <div className="fixed inset-y-0 left-0 hidden w-60 bg-sidebar lg:block" />
      <div className="px-3 pt-3 sm:px-4 lg:pt-4 lg:pr-5 lg:pl-0">
        <div className="h-16 rounded-2xl border bg-card" />
      </div>
      <div className="space-y-4 px-3 pt-8 sm:px-4 lg:pr-5 lg:pl-0">
        <Skeleton className="h-10 w-56 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
