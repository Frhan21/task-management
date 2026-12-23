"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { endSession } from "@/lib/api/end-session";

export function SessionExpired() {
  useEffect(() => {
    void endSession();
  }, []);

  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="font-heading text-lg font-semibold">Sesi berakhir</h1>
        <p className="mt-1 mb-5 text-sm text-muted-foreground">Mengalihkan ke halaman masuk…</p>
        <Button variant="outline" onClick={() => void endSession()}>
          Masuk lagi
        </Button>
      </div>
    </main>
  );
}
