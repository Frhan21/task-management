import cloudinary from "@/lib/cloudinary";

// Satu-satunya modul yang memanggil Cloudinary. "authenticated" membuat file tidak bisa dibuka
// tanpa tanda tangan server; "raw" menjaga isinya persis sama untuk semua tipe.
const ASSET = { resource_type: "raw", type: "authenticated" } as const;
const URL_TTL_SECONDS = 60;
const MAX_IDS_PER_DELETE = 100;
const DELETE_TIMEOUT_MS = 5_000;
// Di bawah batas 60 detik di client, supaya client menerima error dan bukan putus sendiri.
const UPLOAD_TIMEOUT_MS = 45_000;

export async function uploadAttachment(content: Buffer, mimeType: string) {
  const response = await cloudinary.uploader.upload(
    `data:${mimeType};base64,${content.toString("base64")}`,
    { ...ASSET, folder: "task-management", timeout: UPLOAD_TIMEOUT_MS },
  );
  return { publicId: response.public_id, url: response.secure_url };
}

/** Isi file; URL bertanda tangannya hanya dipakai di server. */
export async function fetchAttachment(publicId: string) {
  const url = cloudinary.utils.private_download_url(publicId, "", {
    ...ASSET,
    expires_at: Math.floor(Date.now() / 1000) + URL_TTL_SECONDS,
  });
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Cloudinary gagal mengirim file (${response.status}).`);
  return response.arrayBuffer();
}

/** Dipanggil setelah data di DB terhapus, jadi kegagalan dicatat dan tidak membatalkan request. */
export async function deleteAttachmentFiles(publicIds: string[]) {
  const batches: string[][] = [];
  for (let start = 0; start < publicIds.length; start += MAX_IDS_PER_DELETE) {
    batches.push(publicIds.slice(start, start + MAX_IDS_PER_DELETE));
  }
  await Promise.all(
    batches.map((batch) =>
      withTimeout(cloudinary.api.delete_resources(batch, ASSET)).catch((error: unknown) => {
        // Hanya pesannya: objek error dari SDK bisa memuat kredensial.
        console.error("[attachment] file gagal dihapus:", batch, errorMessage(error));
      }),
    ),
  );
}

// Timeout bawaan Admin API tidak memutus request, sehingga Cloudinary yang macet menahan response.
function withTimeout<T>(request: Promise<T>): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Cloudinary tidak merespons.")), DELETE_TIMEOUT_MS);
  });
  return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
}

// Admin API menolak dengan { error: { message } }, bukan Error.
function errorMessage(error: unknown): string {
  const cause = error && typeof error === "object" && "error" in error ? error.error : error;
  return cause && typeof cause === "object" && "message" in cause
    ? String(cause.message)
    : "tidak diketahui";
}
