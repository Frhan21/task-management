# DB + Auth Foundation (P1–P2 backend)

## Konteks
Fondasi P1 & P2: skema database kanonis (`docs/database/SCHEMA.dbml`), koneksi Prisma,
Auth.js v5 Credentials, register API, proteksi route `proxy.ts`, dan fetcher axios
client/server. UI (`/login`, `/register`) dipisah ke fase lain (keputusan D11).

## Solusi
- Prisma 7.10.1 + `@prisma/adapter-pg`, config di `prisma.config.ts` (muat `.env.local` — satu sumber env, D2).
- Database dev: Neon branch develop (D1). Migration via `prisma migrate dev` (D4).
- Sesi JWT 7 hari (D5), password bcrypt cost 12 (D6).
- Server fetcher axios → URL absolut + forward cookie dari `next/headers` (D7).

## Acceptance Criteria
- [ ] `prisma migrate dev --name init` bersih; seed idempotent (2x jalan tanpa duplikat)
- [ ] Register sukses → user tersimpan dengan `passwordHash`, role Member
- [ ] Email/username duplikat → 409; password salah → 401 pesan generik
- [ ] `proxy.ts` redirect `/dashboard|/projects|/settings` → `/login` tanpa sesi
- [ ] Response API tidak pernah memuat `passwordHash`
- [ ] Fetcher client unwrap envelope; fetcher server bawa cookie sesi
- [ ] `typecheck`, `lint`, `test` hijau

## Dampak
Schema + migration (Neon develop), seed, `src/server/**`, `src/lib/api/**`, `src/proxy.ts`,
route `/api/v1/auth/register`, `.env.example`, ROADMAP/IMPLEMENTATION-PLAN.

## Risiko & Mitigasi
- Test integrasi menulis ke Neon develop → data test pakai prefix `test_` + cleanup `afterAll`.
- Relasi tanpa cascade (owner/createdBy) → default Restrict, sesuai dbml.
