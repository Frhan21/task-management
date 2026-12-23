import { Skeleton } from "@/components/ui/skeleton";

export function ProjectDetailSkeleton() {
  return (
    <div role="status" aria-label="Memuat project" className="space-y-6">
      <Skeleton className="h-9 w-64" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((lane) => (
          <Skeleton key={lane} className="h-64" />
        ))}
      </div>
    </div>
  );
}
