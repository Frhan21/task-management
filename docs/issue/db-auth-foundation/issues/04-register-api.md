# T-04 — Register API

Blocked by: T-02, T-03
Status: resolved

- [x] `src/lib/validation/auth.ts`: `registerSchema`, `loginSchema` (Zod 4)
- [x] `src/server/errors.ts` + envelope `src/lib/utils/api-response.ts` (ARCHITECTURE §10)
- [x] `user-repository` (Prisma only), `auth-service` (bcrypt 12, 409 duplikat, 401 generik), `user-dto`
- [x] `POST /api/v1/auth/register`: 201 / 400 VALIDATION_ERROR / 409 CONFLICT
- [x] Unit test (schema, hash, DTO) + integrasi (register, duplikat 409, login salah 401)
