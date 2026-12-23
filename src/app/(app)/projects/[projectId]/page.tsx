import { Suspense } from "react";
import type { Metadata } from "next";
import { ProjectDetail } from "@/components/features/projects/project-detail";
import { ProjectDetailSkeleton } from "@/components/features/projects/project-detail-skeleton";

export const metadata: Metadata = { title: "Detail project · Task Management" };

// Params dan query URL dibaca di dalam Suspense supaya navigasi ke halaman ini langsung tampil.
export default function ProjectDetailPage({ params }: PageProps<"/projects/[projectId]">) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      {params.then(({ projectId }) => (
        <ProjectDetail projectId={projectId} />
      ))}
    </Suspense>
  );
}
