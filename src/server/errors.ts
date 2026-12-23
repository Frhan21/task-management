// Error bersistem ARCHITECTURE §10: code + status + optional fields (per-input).
export type ErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly fields?: Record<string, string>;

  constructor(code: ErrorCode, status: number, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Data tidak valid.", fields?: Record<string, string>) {
    super("VALIDATION_ERROR", 400, message, fields);
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Sesi tidak valid atau kedaluwarsa.") {
    super("UNAUTHORIZED", 401, message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Kamu tidak punya akses ke resource ini.") {
    super("FORBIDDEN", 403, message);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource tidak ditemukan.", fields?: Record<string, string>) {
    super("NOT_FOUND", 404, message, fields);
    this.name = "NotFoundError";
  }
}

export class PayloadTooLargeError extends AppError {
  constructor(message: string, fields?: Record<string, string>) {
    super("PAYLOAD_TOO_LARGE", 413, message, fields);
    this.name = "PayloadTooLargeError";
  }
}

export class ConflictError extends AppError {
  constructor(message: string, fields?: Record<string, string>) {
    super("CONFLICT", 409, message, fields);
    this.name = "ConflictError";
  }
}
