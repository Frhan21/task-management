import { apiFailure, apiSuccess } from "@/lib/utils/api-response";
import { contentDisposition } from "@/server/attachment-file";
import { openAttachment, removeAttachment } from "@/server/services/attachment-service";
import { requireActor } from "@/server/session";

type Context = { params: Promise<{ attachmentId: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { attachmentId } = await params;
    const file = await openAttachment(actor, attachmentId);
    return new Response(file.content, {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": contentDisposition(file.originalName, file.inline),
        "Cache-Control": "private, no-store",
        // File dari pengguna tampil di origin aplikasi: jangan ditebak tipenya, jangan jalankan skrip.
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'none'; img-src 'self'; object-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'self'",
      },
    });
  } catch (error) {
    return apiFailure(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    const actor = await requireActor();
    const { attachmentId } = await params;
    return apiSuccess(await removeAttachment(actor, attachmentId));
  } catch (error) {
    return apiFailure(error);
  }
}
