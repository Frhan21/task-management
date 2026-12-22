# T-02 — Seed idempotent

Blocked by: T-01
Status: resolved

- [x] `prisma/seed.ts`: role Admin/Member, permission + pivot, 2 user demo (bcrypt 12, password dari `SEED_DEMO_PASSWORD`), 1 project, 6 task
- [x] Idempotent: upsert / find-first; dijalankan 2x tanpa duplikat
- [x] Seed terdaftar di `prisma.config.ts` (`migrations.seed`)
