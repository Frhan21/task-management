import type { Metadata } from "next";
import Link from "next/link";
import { FolderKanban } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Dashboard · Task Management" };

// Ringkasan task per status menyusul di P9.
export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Mulai dari project yang kamu ikuti." />
      <EmptyState
        icon={FolderKanban}
        title="Pekerjaan tim ada di project"
        description="Buka project untuk melihat task per status dan siapa saja anggotanya."
        action={
          <Button asChild>
            <Link href="/projects">Buka project</Link>
          </Button>
        }
      />
    </>
  );
}
