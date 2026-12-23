import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { QueryProvider } from "@/components/layout/query-provider";
import { SessionExpired } from "@/components/layout/session-expired";
import { ShellSkeleton } from "@/components/layout/shell-skeleton";
import { Toaster } from "@/components/ui/sonner";
import { UnauthorizedError } from "@/server/errors";
import { getCurrentUser } from "@/server/session";

// Sesi dibaca di dalam Suspense: dengan cacheComponents, data per-request di luar
// Suspense menggagalkan build.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser().catch((error: unknown) => {
    if (error instanceof UnauthorizedError) return null;
    throw error;
  });
  if (!user) return <SessionExpired />;

  return (
    <QueryProvider>
      <AppShell user={user}>{children}</AppShell>
      <Toaster position="bottom-right" />
    </QueryProvider>
  );
}
