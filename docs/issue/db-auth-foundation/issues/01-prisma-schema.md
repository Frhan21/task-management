# T-01 — Prisma config + schema + migration

Status: resolved

- [x] `prisma7.config.ts` → `prisma.config.ts`, muat `.env.local` (bukan `.env`)
- [x] `prisma/schema.prisma`: 9 tabel + 3 enum sesuai `docs/database/SCHEMA.dbml`
- [x] `prisma migrate dev --name init` → Neon develop; `migrate status` up to date
- [x] `prisma generate` → `src/generated/prisma`

Hasil: migration `20261221170837_init` (Neon develop). Verify: `bunx prisma migrate status`.
