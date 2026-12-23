import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { AppError } from "@/server/errors";

// Envelope satu sumber: { success, data } | { success, error { code, message, fields } }
// Detail: docs/ARCHITECTURE.md §10.

export type ApiErrorBody = {
  code: string;
  message: string;
  fields?: Record<string, string>;
};

export type ApiEnvelope<T> = { success: true; data: T } | { success: false; error: ApiErrorBody };

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json<ApiEnvelope<T>>({ success: true, data }, { status });
}

export function apiFailure(error: unknown) {
  // Sinyal internal Next (mis. prerender selesai) bukan kegagalan API.
  unstable_rethrow(error);
  if (error instanceof AppError) {
    return NextResponse.json<ApiEnvelope<never>>(
      {
        success: false,
        error: { code: error.code, message: error.message, fields: error.fields },
      },
      { status: error.status },
    );
  }
  // Jangan bocorkan detail internal ke client.
  console.error("[api] internal error:", error);
  return NextResponse.json<ApiEnvelope<never>>(
    { success: false, error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan di server." } },
    { status: 500 },
  );
}
