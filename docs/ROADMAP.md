# ROADMAP — Task Management

Status progres implementasi per fase. Berkas ini adalah satu-satunya sumber kebenaran
kemajuan pengerjaan; README sengaja tidak menampilkan checklist agar progres tidak
terbaca langsung dari halaman depan repo.

Rencana lengkap: [`IMPLEMENTATION-PLAN.md`](IMPLEMENTATION-PLAN.md) · Acceptance criteria: [`IMPLEMENTATION-PLAN.md §7`](IMPLEMENTATION-PLAN.md)

## Legenda status

| Status | Arti |
| --- | --- |
| ⬜ | Belum dikerjakan |
| 🟡 | Dikerjakan (in progress) |
| ✅ | Selesai & terverifikasi (test hijau) |
| ⛔ | Ditolak / di luar scope — alasannya ditulis di kolom Catatan |

## Progres fase

| Fase | Deliverable | Status | Catatan |
| --- | --- | :---: | --- |
| P0 | Inisialisasi repo & tooling | ✅ | shadcn/ui, ESLint 9 flat, Prettier, Husky, commitlint, script `typecheck` |
| P1 | Prisma schema + migrasi + seed | ✅ | `prisma.config.ts` (rename dari `prisma7.config.ts`, muat `.env.local`), migration `20261221170837_init`, seed idempotent (terverifikasi 2x) |
| P2 | Auth.js v5 + Credentials + Prisma adapter | ✅ | Backend + UI selesai: register 201/409/401, proxy redirect, halaman `/login` & `/register` (design system v2 "Buku Kerja Tim"), 23 test hijau |
| P3 | OAuth Google/GitHub + tabel `accounts` + refresh token | ✅ | Adapter kustom (bukan `@auth/prisma-adapter`), email terverifikasi → linking, sesi idle 15 mnt + rotasi refresh token; 46 test hijau |
| P4 | RBAC: roles, permissions, pivot | 🟡 | `requireActor()` + policy permission/project selesai untuk project; route `/settings` dan manajemen user belum |
| P5 | Layout app: sidebar, topbar, tema | 🟡 | Token, tipografi, dark mode, dan komponen dasar siap (design system v2). `Shell`/sidebar/topbar belum dibuat — baru halaman auth yang memakai palet baru |
| P6 | CRUD project + anggota | 🟡 | Service + API + otorisasi selesai; halaman UI dan pembersihan Cloudinary belum |
| P7 | CRUD task + board kanban | ⬜ | 4 kolom status, drag-and-drop + fallback keyboard |
| P8 | Lampiran file (Cloudinary) | ⬜ | Maks 2 MB, tipe PDF/PNG/JPG/DOCX |
| P9 | Filter, pencarian, dashboard | ⬜ | Server-side filtering & pagination |
| P10 | Polish: loading/error/empty, a11y | ⬜ | Audit axe bersih |
| P11 | Test suite, seed demo, dokumentasi, deploy | ⬜ | `typecheck`, `lint`, `test`, `test:e2e`, `build` hijau |

## Checklist per fase

Centang (`[x]`) hanya setelah item benar-benar terverifikasi — bukan "sudah ditulis kodenya".

### P0 — Inisialisasi repo & tooling

- [x] `bun add` shadcn/ui + komponen yang dipakai
- [x] `bun add -d` prettier, husky, commitlint, commitizen, vitest, playwright
- [x] Konfigurasi ESLint 9 flat + Prettier + `lint-staged` via Husky
- [x] Script `typecheck`, `test`, `test:e2e` di `package.json`
- [x] `.nvmrc` (Node 22), `.editorconfig`, `.prettierrc.json`
- [x] `bun run typecheck` & `bun run lint` hijau

Catatan: komponen UI yang terpasang — button, input, textarea, label, select, card, badge, avatar, dialog, dropdown-menu, table, tabs, skeleton, tooltip, separator, sonner, sheet, scroll-area, checkbox. Token warna pastel + sidebar/board belum diterapkan — masuk P5.

### P1 — Database

- [x] `prisma/schema.prisma` sesuai `docs/database/SCHEMA.dbml`
- [x] Enum `task_status`, `task_priority`, `project_member_role`
- [x] Tabel `accounts`, `project_members`, `attachments`, `role_permissions`
- [x] Index & relasi cascade sesuai skema
- [x] `prisma migrate dev` menghasilkan migration yang bersih
- [x] `prisma/seed.ts`: role Admin/Member + permission + 2 user demo + 1 project + 6 task
- [x] Seed idempotent (aman dijalankan ulang)

Catatan: Prisma **di-pin ke 7.10.1** (stabil). `prisma.config.ts` (dulu `prisma7.config.ts`) memuat
`.env.local` eksplisit — Prisma 7 tidak memuat `.env` otomatis, dan `.env.local` adalah satu sumber
env untuk CLI Prisma dan runtime app. Dist-tag `latest` Prisma menunjuk 8.x RC; jangan
`bun add prisma` tanpa versi. Seed: password user demo dari `SEED_DEMO_PASSWORD` (`.env.example`).

### P2 — Auth credentials

- [x] `src/server/auth.ts` (Auth.js v5) + `src/server/auth.config.ts` (tanpa adapter)
- [x] `POST /api/v1/auth/register` dengan validasi Zod
- [x] Password hash (bcrypt cost 12)
- [x] `src/proxy.ts` redirect halaman butuh sesi ke `/login`
- [x] Halaman `/login` & `/register` — finish auth (lihat `docs/issue/auth-ui-design/`)
- [x] Test: register sukses, email/username duplikat → 409, password salah → 401

Catatan: sesi JWT 7 hari (keputusan terbuka #2, D5); bcryptjs (D6) menggantikan rencana argon2id
agar build native aman di Windows & Vercel. Test integrasi memakai Neon branch develop (D12),
data test prefix `test_` + cleanup `afterAll`. Halaman auth memakai design system v2
("Buku Kerja Tim": krem + tinta + plate status); `docs/DESIGN-SYSTEM.md` v1 digabung ke bagian Riwayat.

### P3 — OAuth

- [x] Provider Google & GitHub terdaftar di console + callback URL
- [x] Callback sign-in: cari `accounts` → fallback cari user by email → buat user bila baru
- [x] Tabel `accounts` terisi dengan benar, tanpa duplikat
- [x] Link ke user yang email-nya sudah ada
- [x] Test: OAuth dengan email baru & email existing

Catatan: rincian di `docs/issue/oauth-login/spec.md`. Adapter **kustom** `src/server/auth-adapter.ts`
menggantikan `@auth/prisma-adapter` (dep dilepas) — skema kita tak punya model Session/
VerificationToken dan User wajib `roleId`+`username`. Linking via email hanya dengan
`email_verified` dari provider (Google profile, GitHub dioverride ke `/user/emails`).
Token akses/refresh provider TIDAK disimpan di `accounts` (tidak dipakai v1). Sesi baru (D13):
idle 15 menit + rotasi refresh token hash SHA-256 (grace 30s; replay di luar grace mencabut semua
token user); logout mencabut lewat `events.signOut` — kriteria §7 "logout → refresh_token dicabut"
kini berlaku. Smoke manual login Google/GitHub menyusul (butuh kredensial console dev di `.env.local`).
GitHub produksi butuh OAuth App terpisah (callback hanya satu per app).

### P4 — RBAC

- [x] Permission seed (dipakai role Admin & Member)
- [x] Guard `requireActor()`, `assertPermission()`, `assertProjectAccess()` untuk project
- [x] Otorisasi ditegakkan di service, bukan hanya UI
- [ ] Route `/settings` (kelola user) — hanya Admin
- [ ] Test: request langsung ke API `/settings` ditolak (403) bagi non-Admin

### P5 — Layout & design system

- [ ] `Shell` dengan sidebar fixed 240px + topbar 64px
- [ ] Sidebar: grup menu + item aktif + user card (sesuai screenshot referensi)
- [ ] Topbar: sapaan, search, shortcut, notifikasi, profil
- [x] Token warna & plate status + tipografi (`DESIGN-SYSTEM.md §2`, v2 "Buku Kerja Tim")
- [x] Light/dark mode via next-themes
- [ ] Sidebar jadi drawer di < 1024px

### P6 — Project & anggota

- [x] `GET/POST /api/v1/projects`
- [x] `GET/PATCH/DELETE /api/v1/projects/{projectId}`
- [x] `POST/DELETE .../members` — validasi email terdaftar
- [ ] Halaman daftar project & detail project
- [x] Owner otomatis jadi anggota `OWNER`
- [x] Hapus project → cascade task/anggota di DB
- [ ] Hapus file Cloudinary saat hapus project (P8)

### P7 — Task & board kanban

- [ ] `GET/POST /api/v1/projects/{projectId}/tasks`
- [ ] `PATCH/DELETE /api/v1/tasks/{taskId}`
- [ ] `PATCH /api/v1/tasks/{taskId}/status` dengan validasi transisi
- [ ] Form task (judul, deskripsi, assignee, prioritas, due date)
- [ ] Board 4 kolom + kartu task + drag-and-drop + fallback keyboard
- [ ] Assignee harus anggota project
- [ ] Search & filter (judul, assignee, prioritas, status)

### P8 — Lampiran

- [ ] `POST /api/v1/tasks/{taskId}/attachments` (multipart)
- [ ] Validasi server: maks 2 MB + tipe PDF/PNG/JPG/DOCX
- [ ] Upload ke Cloudinary, metadata ke tabel `attachments`
- [ ] `DELETE /api/v1/attachments/{attachmentId}` → hapus file di Cloudinary
- [ ] Download hanya untuk anggota project
- [ ] Test: file > 2 MB ditolak (413), tipe terlarang ditolak

### P9 — Dashboard

- [ ] Ringkasan jumlah task per status
- [ ] Task mendekati due date
- [ ] Task milik user yang login
- [ ] Server-side pagination (TanStack Table v8)

### P10 — Polish & a11y

- [ ] State loading (skeleton), error (+ retry), empty (+ CTA) di semua daftar
- [ ] Pesan error per field pada form
- [ ] `aria-label` pada semua aksi berbasis ikon
- [ ] Navigasi keyboard untuk pindah status
- [ ] Kontras ≥ 4.5:1 di semua status kartu
- [ ] Audit axe: tidak ada violation serious

### P11 — Test, dokumentasi, deploy

- [ ] Unit test: Zod, transisi status, hashing, filter
- [ ] Integrasi test: service + repository
- [ ] E2E: register → login → buat project → buat task → upload → ubah status
- [ ] `bun run typecheck`, `lint`, `test`, `test:e2e`, `build` hijau
- [ ] README & dokumen diperbarui sesuai implementasi
- [ ] `.env` tidak masuk repo; `.env.example` lengkap
- [ ] Deploy preview (Vercel) & verifikasi setup dari clean clone

## Catatan keputusan terbuka

Rincian di [`IMPLEMENTATION-PLAN.md §11`](IMPLEMENTATION-PLAN.md). Ringkas:

1. Status `IN_REVIEW` opsional — hapus bila reviewer menolak.
2. Strategi refresh token (JWT pendek + refresh custom, atau JWT 7 hari).
3. Verifikasi email belum masuk v1.

## Cara memperbarui

- Setiap kali sebuah item selesai, centang di bagian Checklist per fase **dan** ubah status fase di tabel Progres fase.
- Status fase jadi `✅` hanya bila semua item fase tersebut tercentang dan test terkait hijau.
- Bila scope berubah, perbarui juga `IMPLEMENTATION-PLAN.md` di commit yang sama.
- Jangan menuliskan progres di README.
