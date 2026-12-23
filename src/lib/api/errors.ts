import { AxiosError } from "axios";

// Tipe & helper envelope yang dipakai bersama fetcher client dan server.
// Bentuk response: { success: true, data } | { success: false, error } (ARCHITECTURE §10).

export type ApiErrorBody = {
  code: string;
  message: string;
  fields?: Record<string, string>;
};

export type ApiEnvelope<T> = { success: true; data: T } | { success: false; error: ApiErrorBody };

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fields?: Record<string, string>;

  constructor(code: string, status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

export function unwrapEnvelope<T>(envelope: ApiEnvelope<T>): T {
  if (envelope.success) return envelope.data;
  throw new ApiError(envelope.error.code, 200, envelope.error.message, envelope.error.fields);
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof AxiosError) {
    const body = error.response?.data as ApiEnvelope<unknown> | undefined;
    if (body && !body.success && "error" in body) {
      return new ApiError(
        body.error.code,
        error.response?.status ?? 500,
        body.error.message,
        body.error.fields,
      );
    }
    return new ApiError("NETWORK_ERROR", 0, error.message);
  }
  return new ApiError("INTERNAL_ERROR", 500, "Terjadi kesalahan yang tidak terduga.");
}
