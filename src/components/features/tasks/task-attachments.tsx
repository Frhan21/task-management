"use client";

import { useRef, useState } from "react";
import { Download, FileText, ImageIcon, Paperclip, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AttachmentPreview, attachmentUrl } from "@/components/features/tasks/attachment-preview";
import {
  useDeleteAttachment,
  useIsUploading,
  useUploadAttachment,
} from "@/components/features/tasks/use-tasks";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { toApiError } from "@/lib/api/errors";
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENTS_FULL,
  checkAttachment,
  DOCX_MIME,
  MAX_ATTACHMENTS_PER_TASK,
} from "@/lib/validation/attachment";
import type { AttachmentDTO } from "@/server/dto/attachment-dto";

const NAME_CLASS =
  "min-w-0 flex-1 rounded-sm py-2.5 text-left text-sm [overflow-wrap:anywhere] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring";

const sizeFormat = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${sizeFormat.format(Math.max(1, Math.round(bytes / 1024)))} KB`
    : `${sizeFormat.format(bytes / 1024 / 1024)} MB`;

export function TaskAttachments({
  projectId,
  taskId,
  attachments,
  canUpload,
}: {
  projectId: string;
  taskId: string;
  attachments: AttachmentDTO[];
  canUpload: boolean;
}) {
  const upload = useUploadAttachment(projectId, taskId);
  const remove = useDeleteAttachment(projectId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AttachmentDTO | null>(null);
  const [previewing, setPreviewing] = useState<AttachmentDTO | null>(null);
  const busy = useIsUploading(taskId) || uploading !== null;
  const full = attachments.length >= MAX_ATTACHMENTS_PER_TASK;

  // Berurutan supaya batas jumlah di server tidak terlewati. Kegagalan memakai toast agar tetap
  // terlihat bila dialog ditutup sebelum unggahan selesai.
  const uploadAll = async (files: File[]) => {
    for (const file of files) {
      const fail = (description: string) =>
        toast.error(`${file.name} gagal diunggah.`, { description });
      const problem = checkAttachment(file);
      if (problem) {
        fail(problem);
        continue;
      }
      setUploading(file.name);
      try {
        await upload.mutateAsync(file);
      } catch (error) {
        const { status, message } = toApiError(error);
        fail(status === 0 ? "Server tidak bisa dihubungi." : message);
      }
    }
    setUploading(null);
  };

  const closeConfirm = () => {
    setDeleting(null);
    remove.reset();
  };

  return (
    <section aria-labelledby="attachments-heading" className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h3 id="attachments-heading" className="text-sm font-medium text-foreground">
          Lampiran ({attachments.length})
        </h3>
        {canUpload ? (
          <>
            <input
              ref={inputRef}
              type="file"
              multiple
              hidden
              accept={ATTACHMENT_ACCEPT}
              aria-label="Pilih file lampiran"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                // Dikosongkan agar file yang sama bisa dipilih lagi setelah gagal.
                event.target.value = "";
                void uploadAll(files);
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={full || busy}
              onClick={() => inputRef.current?.click()}
            >
              <Paperclip aria-hidden strokeWidth={1.75} />
              Tambah lampiran
            </Button>
          </>
        ) : null}
      </div>

      {attachments.length > 0 ? (
        <ul className="flex flex-col divide-y rounded-xl border bg-card">
          {attachments.map((attachment) => {
            const Icon = attachment.mimeType.startsWith("image/") ? ImageIcon : FileText;
            return (
              <li key={attachment.id} className="flex min-w-0 items-center gap-2 py-1 pr-1 pl-3">
                <Icon
                  aria-hidden
                  strokeWidth={1.75}
                  className="size-4 shrink-0 text-muted-foreground"
                />
                {/* Browser tidak bisa menampilkan DOCX, jadi langsung diunduh. */}
                {attachment.mimeType === DOCX_MIME ? (
                  <a href={attachmentUrl(attachment.id)} download className={NAME_CLASS}>
                    {attachment.originalName}
                    <Download
                      aria-hidden
                      strokeWidth={1.75}
                      className="ml-1.5 inline size-3.5 text-muted-foreground"
                    />{" "}
                    <span className="sr-only">(unduh)</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPreviewing(attachment)}
                    className={NAME_CLASS}
                  >
                    {attachment.originalName}
                  </button>
                )}
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {formatSize(attachment.sizeBytes)}
                </span>
                {attachment.canDelete ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Hapus lampiran ${attachment.originalName}`}
                    onClick={() => setDeleting(attachment)}
                  >
                    <Trash2 aria-hidden strokeWidth={1.75} />
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}

      <p role="status" className="text-xs [overflow-wrap:anywhere] text-muted-foreground">
        {busy
          ? `Mengunggah ${uploading ?? "lampiran"}…`
          : full
            ? ATTACHMENTS_FULL
            : canUpload
              ? "PDF, PNG, JPG, atau DOCX, maksimal 2 MB per file. Langsung tersimpan."
              : attachments.length === 0
                ? "Belum ada lampiran."
                : null}
      </p>

      <AttachmentPreview attachment={previewing} onClose={() => setPreviewing(null)} />
      <ConfirmDialog
        open={deleting !== null}
        title={`Hapus ${deleting?.originalName ?? ""}?`}
        description="File dihapus permanen untuk semua anggota."
        confirmLabel="Hapus lampiran"
        destructive
        pending={remove.isPending}
        error={remove.error}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, {
            onSuccess: () => {
              toast.success("Lampiran dihapus.");
              closeConfirm();
            },
          });
        }}
        onClose={closeConfirm}
      />
    </section>
  );
}
