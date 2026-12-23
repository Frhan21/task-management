<div align="center">

# Task Management

**Aplikasi web task management kolaboratif — project, task, lampiran, dan board kanban untuk tim kecil.**

Dibangun sebagai technical test fullstack.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Prisma](https://img.shields.io/badge/Prisma-7.10.1-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Auth.js](https://img.shields.io/badge/Auth.js-v5-5B4FE9)](https://authjs.dev)
[![Bun](https://img.shields.io/badge/Bun-1.4-f9f1e1?logo=bun&logoColor=black)](https://bun.sh)

</div>

> **Status:** tahap dokumentasi & perencanaan selesai. Implementasi kode mengikuti fase **P0–P11** di [`docs/IMPLEMENTATION-PLAN.md`](docs/IMPLEMENTATION-PLAN.md) dan sedang berjalan.

---

## Daftar Isi

- [Fitur](#-fitur)
- [Peran & Hak Akses](#-peran--hak-akses)
- [Stack](#-stack)
- [Arsitektur Singkat](#-arsitektur-singkat)
- [Struktur Proyek](#-struktur-proyek)
- [Menjalankan di Lokal](#-menjalankan-di-lokal)
- [Environment Variables](#-environment-variables)
- [Scripts](#-scripts)
- [Ringkasan API](#-ringkasan-api)
- [Dokumentasi](#-dokumentasi)
- [Akun Demo](#-akun-demo)

---

## ✨ Fitur

Fitur yang direncanakan untuk v1 (detail & acceptance criteria di [`docs/PRD.md`](docs/PRD.md)):

| Kelompok | Fitur | Keterangan |
| --- | --- | --- |
| **Auth** | Registrasi & login email/password | Password di-hash, sesi JWT di cookie httpOnly |
| | Login OAuth Google & GitHub | Akun baru otomatis dibuat; email yang sudah terdaftar ditautkan ke user yang sama |
| | Logout | Cookie dihapus, refresh token dicabut |
| **Role** | Admin & Member | Berbasis tabel `roles` + `permissions` (pivot `role_permissions`) |
| **Project** | CRUD project | Owner otomatis jadi anggota; anggota lain ditambahkan via email |
| | Manajemen anggota | Tambah / hapus anggota oleh owner/admin |
| **Task** | CRUD task | Judul, deskripsi, assignee, prioritas, due date, status |
| | Board kanban 4 kolom | To Do · In Progress · In Review · Done, drag-and-drop + fallback keyboard |
| | Lampiran file | PDF / PNG / JPG / DOCX maks 2 MB, disimpan di Cloudinary |
| **Kualitas** | Pencarian & filter | Cari judul/deskripsi, filter assignee, prioritas, status |
| | Dashboard | Ringkasan task per status & task mendekati due date |
| | UI responsif | Sidebar → drawer di mobile, board scroll horizontal |
| | State lengkap | Loading skeleton, error, empty state yang eksplisit |
| | Aksesibilitas | Kontras ≥ 4.5:1, navigasi keyboard, audit axe di e2e |

## 👤 Peran & Hak Akses

| Aksi | Admin | Member |
| --- | :---: | :---: |
| Register / login | ✅ | ✅ |
| Buat project | ✅ | ✅ |
| Tambah / hapus anggota | ✅ | ❌ |
| Buat / ubah / hapus task | ✅ | ✅ (project sendiri) |
| Ubah status task | ✅ | ✅ (project sendiri) |
| Upload lampiran | ✅ | ✅ |
| Hapus user / ubah role | ✅ | ❌ |
| Lihat semua project | ✅ | ❌ (hanya yang diikuti) |

Otorisasi dicek di **service layer** (`requireProjectMember`, `requireAdmin`), bukan hanya di UI.

## 🧱 Stack

| Lapis | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict |
| UI | Tailwind CSS v4, shadcn/ui, lucide-react, next-themes (light/dark) |
| Form & validasi | Zod 4 + react-hook-form (satu schema untuk form & API) |
| Data client | axios, TanStack Query v5, TanStack Table v8 (pagination server-side) |
| Auth | Auth.js v5 (Credentials, Google, GitHub), Prisma adapter, JWT |
| Database | PostgreSQL 16 + Prisma 7 (`prisma-client`, `@prisma/adapter-pg`) |
| Storage | Cloudinary (lampiran task, foto profil) |
| Testing | Vitest, React Testing Library, Playwright (+ axe) |
| Tooling | Bun, ESLint 9 flat, Prettier, Husky, commitlint, Commitizen |

## 🏗 Arsitektur Singkat

```mermaid
flowchart LR
    Browser["Browser<br/>Server & Client Components"]
    API["Route Handler<br/>/api/v1/*"]
    Zod["Zod<br/>validasi"]
    Service["Service<br/>aturan bisnis + otorisasi"]
    Repo["Repository<br/>query Prisma"]
    DB[("PostgreSQL")]
    Cloud["Cloudinary"]

    Browser -->|"axios + React Query"| API
    API --> Zod
    API --> Service
    Service --> Repo
    Repo --> DB
    Service -->|"upload / hapus file"| Cloud
```

Aturan layer (lihat [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)):

1. Route handler tipis — parse Zod, panggil service, bungkus response envelope.
2. Otorisasi & aturan bisnis di `server/services`.
3. `server/repositories` hanya Prisma, tanpa HTTP/session.
4. Client hanya menerima DTO, tidak pernah model Prisma mentah.

## 📁 Struktur Proyek

Struktur saat ini + folder target yang menyusul pada fase P1–P11:

```
├── docs/                          # PRD, arsitektur, rencana implementasi, design system, roadmap
│   ├── agents/                    # issue tracker, triage labels, domain
│   └── database/                  # SCHEMA.dbml (kanonis) + riwayat v1
├── e2e/                           # Playwright (smoke test)
├── prisma/                        # [P1] schema.prisma, seed.ts, migrations/
├── src/
│   ├── app/
│   │   ├── layout.tsx             # root layout, metadata, font
│   │   ├── globals.css            # Tailwind v4 + token shadcn
│   │   ├── (auth)/                # [P2] /login, /register
│   │   ├── (app)/                 # [P5-P9] /dashboard, /projects, /projects/[projectId], /settings
│   │   └── api/
│   │       ├── auth/[...nextauth]/ # [P2] Auth.js
│   │       └── v1/                # [P6-P8] projects, tasks, attachments, me
│   ├── components/
│   │   ├── ui/                    # shadcn/ui (button, card, dialog, table, ...)
│   │   ├── layout/                # [P5] Sidebar, Topbar, Shell
│   │   └── features/              # [P6-P8] auth, projects, tasks, attachments
│   ├── server/
│   │   ├── db.ts                  # [P1] Prisma client + adapter
│   │   ├── auth.ts                # [P2-P3] Auth.js config
│   │   ├── services/              # [P2-P8] aturan bisnis + otorisasi
│   │   ├── repositories/          # [P1-P8] query Prisma
│   │   └── dto/                   # [P6-P8] proyeksi data keluar
│   ├── lib/
│   │   ├── utils.ts               # `cn` (clsx + tailwind-merge)
│   │   ├── validation/            # [P2+] schema Zod
│   │   └── cloudinary.ts          # [P8] upload lampiran
│   └── proxy.ts                   # [P2] proteksi route (Next 16)
├── tests/
│   ├── setup.ts                   # setup Vitest + cleanup Testing Library
│   ├── unit/                      # unit test tanpa DB
│   ├── integration/               # integrasi service/repository + DB dev
│   └── components/                # React Testing Library
├── vitest.config.mts              # include tests/ dan setup tests/setup.ts
├── playwright.config.ts           # testDir e2e/
├── AGENTS.md                      # aturan kerja agent
└── .env.example
```

## 🚀 Menjalankan di Lokal

**Prasyarat:** Node 22+, Bun 1.4+, PostgreSQL 16, akun Cloudinary, aplikasi OAuth Google & GitHub.

```bash
# 1. Install dependency
bun install

# 2. Salin env & isi nilainya
cp .env.example .env.local

# 3. Siapkan database
bunx prisma migrate dev
bunx prisma db seed

# 4. Jalankan dev server
bun run dev
```

Buka <http://localhost:3000>.

> Folder `prisma/`, API, dan fitur aplikasi belum ada — akan dikerjakan pada fase P1–P11. Status progres ada di [`docs/ROADMAP.md`](docs/ROADMAP.md).

## 🔐 Environment Variables

Lihat [`.env.example`](.env.example). Isi `.env.local` (tidak di-commit):

| Variabel | Wajib | Contoh / Fungsi |
| --- | :---: | --- |
| `DATABASE_URL` | ✅ | `postgresql://user:pass@localhost:5432/task_management` |
| `AUTH_SECRET` | ✅ | Random string ≥ 32 karakter (`openssl rand -base64 32`) |
| `AUTH_URL` | ✅ | `http://localhost:3000` |
| `AUTH_TRUST_HOST` | ✅ | `true` (di luar Vercel) |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | ⬜ | OAuth client Google |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | ⬜ | OAuth app GitHub |
| `CLOUDINARY_CLOUD_NAME` / `API_KEY` / `API_SECRET` | ⬜ | Upload lampiran (wajib bila fitur lampiran dipakai) |

## 🛠 Scripts

| Command | Fungsi |
| --- | --- |
| `bun run dev` | Dev server di `:3000` |
| `bun run build` | Production build |
| `bun run start` | Menjalankan hasil build |
| `bun run lint` | ESLint |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run test` | Vitest (unit + integrasi + komponen) |
| `bun run test:e2e` | Playwright (chromium; dev server otomatis dijalankan) |
| `bun run format` / `format:check` | Prettier (write / check) |
| `bunx prisma generate` | Regenerate Prisma Client |
| `bunx prisma migrate dev` | Migrasi ke DB dev |
| `bunx prisma db seed` | Isi data demo |
| `bun run commit` | Commitizen interactive commit |

## 🔌 Ringkasan API

Semua endpoint di bawah `/api/v1`, respons berbentuk `{ success, data }` atau `{ success: false, error }`.
Daftar lengkap + aturan akses: [`docs/IMPLEMENTATION-PLAN.md §6`](docs/IMPLEMENTATION-PLAN.md).

| Method | Path | Akses |
| --- | --- | --- |
| `POST` | `/auth/register` | publik |
| `GET` | `/me` | session |
| `GET` `POST` | `/projects` | session |
| `GET` `PATCH` `DELETE` | `/projects/{projectId}` | member / owner |
| `POST` `DELETE` | `/projects/{projectId}/members` | owner / admin |
| `GET` `POST` | `/projects/{projectId}/tasks` | member project |
| `PATCH` `DELETE` | `/tasks/{taskId}` | member project |
| `PATCH` | `/tasks/{taskId}/status` | member project |
| `POST` | `/tasks/{taskId}/attachments` | member project |
| `GET` | `/attachments/{attachmentId}` | member project |
| `DELETE` | `/attachments/{attachmentId}` | uploader / owner / admin |

## 📚 Dokumentasi

| Dokumen | Isi |
| --- | --- |
| [`docs/PRD.md`](docs/PRD.md) | Tujuan, peran, kebutuhan fungsional F-01–F-13, alur utama, NFR, akun demo |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Layer, struktur folder, ERD, alur request, desain auth, alur upload, error envelope |
| [`docs/IMPLEMENTATION-PLAN.md`](docs/IMPLEMENTATION-PLAN.md) | Fase P0–P11, matriks versi, 16 endpoint, acceptance criteria, testing, keamanan, risiko |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Checklist internal per fase (progres tidak diringkas di README) |
| [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) | Token warna & gradient kartu, tipografi, layout, 14 komponen, state UI, aksesibilitas |
| [`docs/database/SCHEMA.dbml`](docs/database/SCHEMA.dbml) | Skema database kanonis (10 tabel, 3 enum, index, cascade) |
| [`docs/agents/`](docs/agents/) | Issue tracker, triage labels, dokumentasi domain + ADR |
| [`AGENTS.md`](AGENTS.md) | Aturan kerja agent (workflow, git guardrails, batas layer) |

## 🔑 Akun Demo

Dibuat oleh `bunx prisma db seed`:

| Peran | Email | Password |
| --- | --- | --- |
| Admin | `admin@demo.dev` | `Admin123!` |
| Member | `member@demo.dev` | `Member123!` |

---

<div align="center">

Dokumentasi lengkap ada di [`docs/`](docs/). Dibangun dengan ❤️ dan banyak ☕.

</div>
