import type { Metadata } from "next";
import { UserManagement } from "@/components/features/users/user-management";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Pengaturan · Task Management" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Pengaturan" description="Kelola user dan role mereka." />
      <UserManagement />
    </>
  );
}
