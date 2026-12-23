# ARCHITECTURE — Task Management

Dokumen arsitektur sistem. Versi: 1.0 · Terakhir diperbarui: 2026-06-01

## 1. Prinsip

1. **Layered & tipis** — route handler hanya parse + panggil service; logic bisnis tidak di route.
2. **Otorisasi di server** — UI menyembunyikan tombol, tapi service yang benar-benar menolak.
3. **DTO, bukan model mentah** — Prisma model tidak pernah dikirim ke client.
4. **Satu sumber validasi** — schema Zod dipakai bersama oleh form dan API.
5. **Server Components default** — interactivity hanya di tempat yang perlu (board kanban, form).

## 2. Stack (dikunci)

| Lapis      | Pilihan                                                                             |
| ---------- | ----------------------------------------------------------------------------------- |
| Framework  | Next.js 16 App Router (Turbopack), React 19, TypeScript strict                        |
| Styling    | Tailwind CSS v4 + shadcn/ui (CSS variables), lucide-react, next-themes               |
| Validasi   | Zod 4 + react-hook-form                                                              |
| Data client| axios + TanStack Query v5 + TanStack Table v8 (pagination server-side)               |
| Auth       | Auth.js v5 (NextAuth) — Credentials + Google + GitHub, JWT strategy, Prisma adapter   |
| DB         | PostgreSQL 16 + Prisma 7.10.1 (stabil, di-pin) — `prisma-client` generator, `@prisma/adapter-pg` |
| Media      | Cloudinary (lampiran task, foto profil)                                             |
| Testing    | Vitest + React Testing Library + Playwright (+ axe untuk a11y)                       |
| Deploy     | Vercel + GitHub Actions                                                              |
| Tooling    | ESLint 9 flat, Prettier, Husky, commitlint, commitizen, Bun                           |

## 3. Diagram Layer

```
Browser
  │
  ├─ Server Component (halaman statis/daftar) ──┐
  │                                              │
  └─ Client Component (dashboard, board, form)   │
        │  axios + TanStack Query                 │
        ▼                                       │
  Route Handler /api/v1/*  ── zod parse ──►  service  ──►  repository  ──►  Prisma 7  ──►  PostgreSQL
        │                        ▲                                    │
        │                        │                                    └──►  Cloudinary (upload)
        └─ Auth.js (NextAuth)     └─ requireMember() / requireAdmin() / requireProjectMember()
```

Aturan batas layer:

1. Route handler **tidak** melakukan query Prisma langsung.
2. Service sudah memakai session, jadi validasi ulang di route tidak perlu.
3. Repository hanya tahu Prisma — tidak tahu HTTP maupun session.
4. Semua data keluar lewat DTO di `server/dto`.
5. Validasi input berada di `lib/validation`, dipakai form maupun route.

## 4. Struktur Folder

```
src/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (auth)/register/page.tsx
│   ├── (app)/dashboard/page.tsx
│   ├── (app)/projects/page.tsx
│   ├── (app)/projects/[projectId]/page.tsx
│   ├── (app)/settings/page.tsx
│   ├── api/auth/[...nextauth]/route.ts
│   └── api/v1/
│       ├── auth/register/route.ts
│       ├── me/route.ts
│       ├── projects/route.ts
│       ├── projects/[projectId]/route.ts
│       ├── projects/[projectId]/members/route.ts
│       ├── projects/[projectId]/members/[userId]/route.ts
│       ├── projects/[projectId]/tasks/route.ts
│       ├── tasks/[taskId]/route.ts
│       ├── tasks/[taskId]/status/route.ts
│       ├── tasks/[taskId]/attachments/route.ts
│       └── attachments/[attachmentId]/route.ts
├── components/
│   ├── ui/            # shadcn/ui
│   ├── layout/        # Sidebar, Topbar, Shell
│   └── features/      # auth, projects, tasks, attachments
├── server/
│   ├── db.ts          # Prisma client + adapter
│   ├── auth.ts        # Auth.js config
│   ├── auth.config.ts # config yang dipakai proxy.ts (tanpa adapter)
│   ├── session.ts     # requireActor(): sesi + role/permission terbaru dari DB
│   ├── services/      # aturan bisnis + otorisasi
│   ├── repositories/  # query Prisma
│   └── dto/           # proyeksi data keluar
├── lib/
│   ├── validation/    # schema zod
│   ├── utils/         # privacy-projection, format, cn
│   └── cloudinary.ts
├── proxy.ts           # proteksi route (Next 16: middleware.ts → proxy.ts)
└── types/
```

Test dipisahkan dari kode aplikasi agar `src/` hanya berisi kode produksi:

```
tests/
├── setup.ts           # env test + cleanup React Testing Library
├── unit/              # logic/service dengan dependency palsu, tanpa DB
├── integration/       # service/repository + DB dev; data berprefix test_
└── components/        # React Testing Library + jsdom
e2e/                   # Playwright; tidak dijalankan oleh Vitest
```

Vitest hanya membaca `tests/**/*.{test,spec}.{ts,tsx}` melalui `vitest.config.mts`.
Import test tetap memakai alias `@/` agar perpindahan file tidak mengubah referensi kode.

## 5. Model Data (ERD ringkas)

```
users ──< accounts
  │  └─< refresh_token
  ├─ role_id ─> roles ──< role_permissions >── permissions
  ├─< projects (owner_id)
  ├─< project_members >── projects
  ├─< tasks (created_by)   tasks.assignee_id ─> users
  └─< attachments (uploaded_by)

projects ──< tasks ──< attachments
```

Detail kolom & index: `docs/database/SCHEMA.dbml`.

## 6. Alur Request (contoh: buat task)

1. Client `POST /api/v1/projects/{projectId}/tasks` dengan body JSON.
2. Route mem-parse body dengan schema Zod `createTaskSchema`.
3. Route memanggil `taskService.create({ projectId, actor, input })`.
4. Service: `requireProjectMember(actor, projectId)` → cek role/permission → `repo.insert()`.
5. Repository menjalankan Prisma `create` + `include`.
6. Service memetakan hasil ke DTO `TaskDTO`.
7. Route membungkus dalam envelope `{ success: true, data }` atau `{ success: false, error }`.

## 7. Desain Auth

- **Strategi sesi**: JWT pada cookie httpOnly, `sameSite=lax`, `secure` di production.
- **Credentials**: register membuat user dengan `password_hash` (argon2/bcrypt, cost ≥ 12).
- **OAuth**: Google + GitHub via Auth.js. Tabel `accounts` menyimpan `(provider, provider_account_id)` unik.
  - Callback: cari `accounts` → jika tidak ada, cari user by email → jika tidak ada, buat user + `accounts`.
- **Refresh token**: disimpan hashed di `refresh_token` (`token_hash` unik), field `revoked_at` diisi saat logout/revoke.
- **Linking akun**: user yang sudah login boleh menautkan provider tambahan. V1: minimal, opsional.
- **Proteksi route**: `proxy.ts` memaksa redirect ke `/login` untuk halaman yang butuh sesi;
  ini kenyamanan, bukan keamanan — otorisasi tetap di service.

## 8. Privasi & DTO

| Data              | Atlahan ke siapa              |
| ----------------- | ----------------------------- |
| `password_hash`   | Tidak pernah keluar           |
| `refresh_token`   | Hanya hash, tidak keluar      |
| `email` anggota   | Hanya anggota project & Admin |
| Task project lain | Tidak terlihat, tidak di-list |

Semua list task/project di-query dengan filter keanggotaan, bukan difilter setelah fetch.

## 9. Alur Upload (Cloudinary)

1. Client pilih file → cek ukuran (≤ 2 MB) dan tipe (PDF/PNG/JPG/DOCX) di sisi client untuk UX.
2. `POST /api/v1/tasks/{taskId}/attachments` dengan `multipart/form-data`.
3. Server cek keanggotaan project, ukuran, jumlah (maks. 10 per task), dan tipe menurut isi file (MIME dari client diabaikan).
4. Upload ke Cloudinary dengan `resource_type: "raw"` dan `type: "authenticated"` untuk semua tipe, agar isi file persis sama dan tidak bisa dibuka tanpa tanda tangan server.
5. Simpan metadata ke `attachments` (public_id, url, mime, size, nama asli).
6. `GET /api/v1/attachments/{attachmentId}` mengecek akses lalu mengirim isi file; URL Cloudinary tidak pernah dikirim ke client.
7. Hapus attachment, task, atau project → hapus record, lalu file di Cloudinary. Kegagalan Cloudinary dicatat di log dan tidak membatalkan request.

Batas 2 MB ditegakkan di server; validasi client hanya lapisan kenyamanan.

## 10. Error & Response Envelope

```ts
{ success: true, data: ... }
{ success: false, error: { code: "FORBIDDEN", message: "...", fields?: {...} } }
```

Kode: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404),
`CONFLICT` (409), `PAYLOAD_TOO_LARGE` (413), `INTERNAL_ERROR` (500).

## 11. Deployment

- Vercel: preview per PR, production saat merge ke `main`.
- Environment: `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `AUTH_GOOGLE_ID/SECRET`, `AUTH_GITHUB_ID/SECRET`,
  `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET`.
- GitHub Actions: lint + typecheck + test + build pada PR.
