"use client";

import { FileQuestion, LockKeyhole } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { toApiError } from "@/lib/api/errors";

// Data lama tetap ditampilkan bila refresh latar belakang gagal karena gangguan, kecuali
// server menyatakan aksesnya sudah hilang.
export function isAccessError(error: unknown) {
  return error != null && [403, 404].includes(toApiError(error).status);
}

// 403/404 bukan gangguan sementara, jadi tidak menawarkan "Coba lagi".
export function ErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { status, message } = toApiError(error);

  if (status === 403) {
    return (
      <EmptyState
        icon={LockKeyhole}
        title="Tidak punya akses"
        description="Kamu tidak punya izin membuka halaman ini. Minta akses ke Owner project atau Admin."
      />
    );
  }
  if (status === 404) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Tidak ditemukan"
        description="Data ini sudah dihapus atau alamatnya salah."
      />
    );
  }
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm text-destructive"
    >
      <span>{status === 0 ? "Server tidak bisa dihubungi. Periksa koneksimu." : message}</span>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Coba lagi
      </Button>
    </div>
  );
}
