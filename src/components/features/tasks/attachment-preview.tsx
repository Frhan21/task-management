"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AttachmentDTO } from "@/server/dto/attachment-dto";

export const attachmentUrl = (id: string) => `/api/v1/attachments/${encodeURIComponent(id)}`;

/** Pratinjau PDF dan gambar; akses dicek API setiap kali file dimuat. */
export function AttachmentPreview({
  attachment,
  onClose,
}: {
  attachment: AttachmentDTO | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={attachment !== null} onOpenChange={(open) => !open && onClose()}>
      {attachment ? (
        <DialogContent className="max-h-[calc(100dvh-2rem)] grid-cols-[minmax(0,1fr)] sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle className="pr-8 leading-snug [overflow-wrap:anywhere]">
              {attachment.originalName}
            </DialogTitle>
            <DialogDescription className="sr-only">Pratinjau lampiran</DialogDescription>
          </DialogHeader>
          <PreviewContent attachment={attachment} />
          <DialogFooter>
            <Button asChild variant="outline">
              <a href={attachmentUrl(attachment.id)} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden strokeWidth={1.75} />
                Buka di tab baru
              </a>
            </Button>
          </DialogFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function PreviewContent({ attachment }: { attachment: AttachmentDTO }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const src = attachmentUrl(attachment.id);
  const isImage = attachment.mimeType.startsWith("image/");

  // Umumnya browser ponsel: iframe PDF akan kosong atau malah memicu unduhan.
  if (!isImage && navigator.pdfViewerEnabled === false) {
    return (
      <p className="py-10 text-center text-muted-foreground">
        Browser ini tidak bisa menampilkan PDF di dalam halaman.
      </p>
    );
  }
  if (state === "failed") {
    return (
      <p role="alert" className="py-10 text-center text-destructive">
        Gambar gagal dimuat.
      </p>
    );
  }
  return (
    <div className="relative min-h-40">
      {state === "loading" ? (
        <p
          role="status"
          className="absolute inset-0 grid place-items-center rounded-xl bg-muted text-muted-foreground"
        >
          Memuat file…
        </p>
      ) : null}
      {isImage ? (
        // next/image tidak membawa cookie sesi, sehingga API akan menolaknya.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={attachment.originalName}
          onLoad={() => setState("ready")}
          onError={() => setState("failed")}
          className="relative mx-auto max-h-[70dvh] max-w-full rounded-xl object-contain"
        />
      ) : (
        <iframe
          src={src}
          title={attachment.originalName}
          onLoad={() => setState("ready")}
          className="relative h-[70dvh] w-full rounded-xl border"
        />
      )}
    </div>
  );
}
