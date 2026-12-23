# IMPLEMENTATION-PLAN — Task Management

Rencana implementasi bertahap. Versi: 1.0 · Terakhir diperbarui: 2026-06-01
Status: **belum diimplementasikan** (dokumen disusun sebelum mulai coding).

## 1. Tujuan Rencana

Menyusun urutan kerja agar tiap fase menghasilkan tranche vertikal yang bisa didemokan
(schema → service → API/UI → test), bukan lapisan yang menggantung.

## 2. Fase P0–P11

| Fase | Deliverable                                  | Hasil yang bisa didemokan                                   |
| ---- | -------------------------------------------- | ------------------------------------------------------------ |
| P0   | Inisialisasi repo & tooling                   | Next 16 + TS strict + Tailwind 4 + shadcn + ESLint + Bun     |
| P1   | Prisma schema + migrasi + seed               | `prisma migrate dev` jalan, `prisma/seed` isi data demo       |
| P2   | Auth.js v5 + Credentials + Prisma adapter     | Register + login email/password berfungsi                    |
| P3   | OAuth Google/GitHub + tabel `accounts`       | Login sosial + akun otomatis dibuat saat email baru         |
| P4   | RBAC: roles, permissions, pivot              | `requireAdmin()`/`requireMember()` + route Admin             |
| P5   | Layout app: sidebar, topbar, tema            | Shell responsif sesuai design system                         |
| P6   | CRUD project + anggota                       | Buat project, tambah/hapus anggota, daftar project user     |
| P7   | CRUD task + board kanban                     | 4 kolom status, kartu task, drag-and-drop                    |
| P8   | Lampiran file (Cloudinary)                   | Upload ≤ 2 MB, tampil di detail task, hapus lampiran        |
| P9   | Filter, pencarian, dashboard                 | Cari/filter task, ringkasan dashboard                        |
| P10  | Polish: loading/error/empty, a11y, i18n ID   | Semua state UI eksplisit, audit axe bersih                   |
| P11  | Test suite, seed demo, dokumentasi, deploy    | `typecheck`, `lint`, `test`, `test:e2e`, `build` hijau        |

Fase P1–P4 adalah fondasi; P5 bisa berjalan paralel dengan P3/P4.

## 3. Matriks Versi

| Paket            | Versi  | Catatan                                  |
| ---------------- | ------ | ---------------------------------------- |
| next             | 16.x   | `middleware.ts` → `proxy.ts`             |
| react / react-dom| 19.x   |                                          |
| typescript       | 5.x    | `strict: true`                           |
| tailwindcss      | 4.x    | CSS-first config                         |
| zod              | 4.x    | satu schema untuk form & API             |
| prisma           | 7.10.1  | **stabil** — generator `prisma-client` + `@prisma/adapter-pg`. Dist-tag `latest` sekarang menunjuk 8.x RC, jadi versi **di-pin eksplisit**; jangan pakai `bun add prisma` tanpa versi |
| next-auth        | 5.x    | beta line v5                             |
| @tanstack/react-query | 5.x |                                          |
| @tanstack/react-table  | 8.x | **pin v8**, jangan v9 alpha              |
| vitest           | 3.x    |                                          |
| @playwright/test | 1.x    |                                          |
| Node             | 22     | `.nvmrc`                                 |

## 4. Struktur Folder

Lihat `docs/ARCHITECTURE.md` (canonical).

## 5. Desain Auth

Ringkas: lihat `docs/ARCHITECTURE.md`. Titik implementasi:

- `src/server/auth.config.ts` — konfigurasi Auth.js (dipakai `proxy.ts`): providers, callback
  jwt/session, callback `signIn` yang menolak email provider tidak terverifikasi, event
  `signOut` yang mencabut refresh token.
- `src/server/auth.ts` — konfigurasi penuh + **adapter kustom** `src/server/auth-adapter.ts`
  (bukan `@auth/prisma-adapter`: skema kita tak punya model Session/VerificationToken dan User
  wajib `roleId`+`username`).
- Sesi (D13): cookie JWT 7 hari sebagai amplop; sesi aktif terbatas idle 15 menit (`rfe` di
  token). Rotasi refresh token di `refresh-token-service.ts` — hash SHA-256 di tabel
  `refresh_token`, grace rotasi 30s, replay di luar grace mencabut semua token user. Berlaku
  untuk semua jalur login (Credentials, Google, GitHub).
- Rotasi hanya di `proxy.ts` (matcher mencakup `/api/v1`), karena `auth()` di route handler dan
  Server Component membuang `Set-Cookie`. Di sana token hanya diverifikasi. Cookie dikirim hanya
  bila token dirotasi, agar response lambat tidak menimpa token baru.
- Linking via email (`allowDangerousEmailAccountLinking`) hanya aktif karena `signIn` callback
  menolak profil dengan email tidak terverifikasi; GitHub dioverride memakai `/user/emails`
  (email primary + flag `verified`). Token akses/refresh provider tidak disimpan di `accounts`.
- Menautkan akun password menghapus password dan semua refresh token-nya dalam satu transaksi
  (`oauth-service.ts`), karena email saat mendaftar tidak diverifikasi.
- `src/lib/validation/auth.ts` — `registerSchema`, `loginSchema`.
- Password hashing: bcrypt cost 12 (bcryptjs) di `src/server/services/auth-service.ts`.
- `AUTH_SECRET` wajib ada di `.env.local` (lihat `.env.example`).

## 6. Modul & Endpoint

| Method | Path                                              | Auth            | Desc                          |
| ------ | ------------------------------------------------- | --------------- | ----------------------------- |
| POST   | `/api/v1/auth/register`                           | publik          | Buat akun email/password       |
| GET    | `/api/v1/me`                                      | session         | Profil user + permission       |
| GET    | `/api/v1/users`                                   | user:manage     | Daftar user                    |
| PATCH  | `/api/v1/users/{userId}`                          | user:manage     | Ubah role (bukan diri sendiri) |
| DELETE | `/api/v1/users/{userId}`                          | user:manage     | Hapus user, alihkan datanya    |
| GET    | `/api/v1/projects`                                | session         | List project milik/followed   |
| POST   | `/api/v1/projects`                                | session         | Buat project                   |
| GET    | `/api/v1/projects/{projectId}`                    | member project  | Detail + anggota               |
| PATCH  | `/api/v1/projects/{projectId}`                    | owner/admin     | Ubah nama/deskripsi            |
| DELETE | `/api/v1/projects/{projectId}`                    | owner/admin     | Hapus project                  |
| POST   | `/api/v1/projects/{projectId}/members`            | owner/admin     | Tambah anggota                 |
| DELETE | `/api/v1/projects/{projectId}/members/{userId}`   | owner/admin     | Hapus anggota                  |
| GET    | `/api/v1/projects/{projectId}/tasks`              | member project  | List task (`q`, `assigneeId`, `priority`, `status`) |
| POST   | `/api/v1/projects/{projectId}/tasks`              | member project  | Buat task                      |
| PATCH  | `/api/v1/tasks/{taskId}`                          | member project  | Ubah task                      |
| DELETE | `/api/v1/tasks/{taskId}`                          | member project  | Hapus task                     |
| PATCH  | `/api/v1/tasks/{taskId}/status`                   | member project  | Pindah status (`from`, `status`); 409 bila `from` usang |
| POST   | `/api/v1/tasks/{taskId}/attachments`              | member project  | Upload lampiran                |
| GET    | `/api/v1/attachments/{attachmentId}`              | member project  | Buka atau unduh lampiran       |
| DELETE | `/api/v1/attachments/{attachmentId}`              | uploader/owner/admin | Hapus lampiran            |

Halaman (Server Component): `/login`, `/register`, `/dashboard`, `/projects`,
`/projects/[projectId]`, `/settings`.

## 7. Acceptance Criteria

Checklist ini yang dipakai saat review / demo. Setiap poin harus ter-cover test atau terlihat di UI.

### Auth

- [ ] Register berhasil → user tersimpan dengan `password_hash` (bukan password polos), role `MEMBER`.
- [ ] Register dengan email/username duplikat → 409 + pesan jelas.
- [ ] Login dengan kredensial salah → 401, tidak membocorkan apakah email terdaftar.
- [ ] Login Google & GitHub berhasil → sesi cookie httpOnly terbentuk.
- [x] OAuth dengan email baru → user + `accounts` otomatis dibuat, tidak duplikat.
- [x] OAuth dengan email yang sudah ada → memakai user yang sama (tidak creates duplikat).
- [x] Logout → cookie dihapus, `refresh_token` dicabut (`revoked_at` terisi).
- [x] Akses halaman tanpa sesi → redirect `/login`.

### Role & permission

- [x] Admin bisa buka `/settings` dan daftar user; Member mendapat 403.
- [x] User non-anggota project mendapat 403 saat membuka task project tersebut.
- [x] Permission dicek di service (bukan hanya UI) — request langsung ke API tetap ditolak.

### Project

- [x] Buat project → project muncul di daftar, owner otomatis jadi anggota role `OWNER`.
- [x] Tambah anggota via email terdaftar → anggota bisa membuka project.
- [x] Hapus anggota → anggota lama tidak bisa lagi membuka project.
- [x] Hapus project → task & attachment ikut terhapus (cascade) dan file dihapus dari Cloudinary.

### Task

- [x] Buat task dengan judul, deskripsi, assignee, prioritas, due date → tampil di kolom To Do.
- [x] Task tanpa assignee tetap bisa dibuat.
- [x] Ubah status hanya boleh ke status yang valid (tabel transisi di `docs/agents/DOMAIN.md §4`).
- [x] Transisi status tidak valid → 400 dengan pesan jelas.
- [x] Edit dan hapus task hanya oleh anggota project.

### Lampiran

- [x] Upload PDF/PNG ≤ 2 MB berhasil, chip lampiran muncul di kartu task.
- [x] Upload file > 2 MB ditolak di server (bukan hanya client) dengan 413.
- [x] Upload tipe terlarang (mis. `.exe`) ditolak di server.
- [x] Download lampiran hanya untuk anggota project.
- [x] Hapus attachment menghapus file di Cloudinary.

### UI

- [ ] Board menampilkan 4 kolom (To Do, In Progress, In Review, Done).
- [ ] Card menampilkan judul, prioritas, due date, assignee, jumlah lampiran.
- [ ] Search & filter bekerja (judul, assignee, prioritas, status).
- [ ] Dashboard menampilkan ringkasan per status dan task mendekati due date.
- [ ] Layout responsif: sidebar jadi drawer di mobile, board scroll horizontal.
- [ ] Setiap daftar punya state loading, error, dan empty.
- [ ] Form invalid menampilkan pesan per field.
- [ ] Audit axe pada halaman utama tidak menemukan violation serious.

### Non-fungsional

- [ ] `bun run typecheck`, `bun run lint`, `bun run test`, `bun run test:e2e`, `bun run build` hijau.
- [ ] Tidak ada secret yang masuk repo (`.env.example` ada, `.env` ter-ignore).
- [ ] Password/refresh token tidak pernah muncul di response API.

## 8. Testing

| Jenis         | Cakupan                                                     | Tool                |
| ------------- | ----------------------------------------------------------- | ------------------- |
| Unit          | Validasi Zod, transisi status, enkripsi password, filter query | Vitest            |
| Integrasi     | Service + repository + DB dev (test container/lokal)         | Vitest              |
| Komponen      | Form task, card, board, state kosong                         | RTL                 |
| E2E           | Register → login → buat project → buat task → upload → status | Playwright        |
| A11y          | Halaman utama & form                                         | axe via Playwright  |

Test disimpan terpisah dari kode produksi: `tests/unit`, `tests/integration`, dan `tests/components`.
Playwright tetap berada di `e2e`; setup Vitest berada di `tests/setup.ts`.

Seed data untuk test dibuat oleh `prisma/seed.ts` (fixture terpisah untuk test).

## 9. Keamanan

- Password di-hash argon2id/bcrypt (cost ≥ 12); reset password tidak ada di v1.
- Cookie sesi httpOnly, sameSite lax, secure di production; JWT berumur pendek + refresh token hashed.
- Validasi Zod di setiap endpoint; parameterized query Prisma (tidak ada string SQL mentah).
- Otorisasi dicek per resource (keanggotaan project), bukan hanya tipe user.
- Upload: cek MIME asli (magic bytes bila memungkinkan), batas 2 MB, nama file di-sanitasi.
- Rate limit sederhana pada endpoint auth (in-memory, single instance) atau Upstash.
- Rate limit & error log tidak membocorkan email/password/token.

## 10. Risiko

| Risiko                                       | Mitigasi                                                    |
| -------------------------------------------- | ----------------------------------------------------------- |
| Cloudinary private delivery merepotokan      | Simpan `public_id`, gunakan signed/authenticated URL via route handler |
| OAuth email tidak terverifikasi dari provider | Verifikasi email sebelum login kredensial; OAuth diasumsikan sudah terverifikasi provider |
| Kanban drag-and-drop bermasalah di touch      | Tombol fallback untuk pindah status, test manual di mobile   |
| Scope melebar (realtime, chat, subtask)       | Cut-off eksplisit di PRD §4, backlog terpisah               |
| Time-box 3 hari                               | P0–P9 harus selesai dulu; P10/P11 jadi stretch               |

## 11. Keputusan Terbuka

1. **Status `In Review`** — brief hanya menyebut To Do → In Progress → Done; design reference memakai
   empat kolom. Keputusan sementara: **empat status** (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`)
   dengan `IN_REVIEW` opsional. Kalau reviewer menolak, hapus enum nilainya + kolom board.
2. ~~**Refresh token**~~ — diputuskan: sesi idle 15 menit + rotasi refresh token sendiri di tabel
   `refresh_token` (7 hari), dirotasi hanya di proxy.
3. **Verifikasi email** — belum masuk v1; bila diwajibkan, tambah tabel `verification_tokens`.
4. **Paginasi** — TanStack Table v8 dengan server-side pagination untuk daftar task besar.
