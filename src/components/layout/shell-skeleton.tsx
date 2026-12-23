import { Skeleton } from "@/components/ui/skeleton";

export function ShellSkeleton() {
  return (
    <div className="min-h-dvh lg:pl-60" role="status" aria-label="Memuat halaman">
      <div className="fixed inset-y-0 left-0 hidden w-60 bg-sidebar lg:block" />
      <div className="h-16 border-b" />
      <div className="space-y-4 p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}
